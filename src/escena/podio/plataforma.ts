/* La plataforma: una torre de la cancha con un hoyo gigante de verdad. Y, atrás, las torres del público */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { matColor } from '../comun/colores';
import { caja, fundir, type Pieza } from '../comun/piezas';
import {
  BLANCO,
  bloque,
  borde,
  CLASE,
  comoPared,
  dePista,
  HOYO,
  LADOS,
  malla,
  tenir,
  type Taller
} from './piezas';

const { sin, cos, PI } = Math;
const ANCHO = 15.4;
const LARGO = 8.8;
const ALTO = 34;
const FONDO_HOYO = '#120b22';

export function ponerPlataforma(raiz: THREE.Object3D, taller: Taller) {
  const muros = fundir(paredes(taller), true);
  malla(raiz, taller.tema.anime ? comoPared(muros, CLASE.muro, () => 0) : dePista(muros), taller.pared);
  malla(
    raiz,
    fundir(borde(ANCHO + 0.1, LARGO + 0.1, 0.1, taller.claro, { grosor: 0.34, alto: 0.34 }), true),
    taller.liso
  );
  malla(raiz, dePista(fundir([pisoConHueco(taller)], true)), taller.piso).castShadow = false;
  malla(raiz, fundir(aroDelHoyo(), true), taller.liso);
  ponerVaso(raiz, taller);
}

/** Las cuatro paredes, con cubos que sobresalen adelante. En Colina Sakura son de piedra pintada, y los cubos sobran */
function paredes({ tema, azar }: Taller): Pieza[] {
  const y = -ALTO / 2 + 0.02;
  const piezas: Pieza[] = [
    ...LADOS.map((lado): Pieza => ({
      forma: bloque(ANCHO, ALTO, 0.5, 0.1),
      color: tema.pared,
      lugar: [0, y, lado * (LARGO / 2 - 0.25)]
    })),
    ...LADOS.map((lado): Pieza => ({
      forma: bloque(0.5, ALTO, LARGO, 0.1),
      color: tema.pared,
      lugar: [lado * (ANCHO / 2 - 0.25), y, 0]
    }))
  ];
  for (let i = 0; i < (tema.anime ? 0 : 15); i++) {
    const lado = 0.5 + azar();
    piezas.push({
      forma: bloque(lado, lado, lado, 0.05),
      color: tenir(tema.pared, '#ffffff', azar() * 0.22),
      lugar: [-7 + azar() * 14, -1.4 - azar() * 7, LARGO / 2 - 0.1 + (azar() - 0.5) * 0.3]
    });
  }

  return piezas;
}

function pisoConHueco({ tema }: Taller): Pieza {
  const x = ANCHO / 2 - 0.2;
  const z = LARGO / 2 - 0.2;
  const forma = new THREE.Shape([
    new THREE.Vector2(-x, -z),
    new THREE.Vector2(x, -z),
    new THREE.Vector2(x, z),
    new THREE.Vector2(-x, z)
  ]);
  const hueco = new THREE.Path();
  hueco.absarc(0, -HOYO.z, HOYO.radio, 0, TAU, true);
  forma.holes.push(hueco);
  return { forma: new THREE.ShapeGeometry(forma, 40), color: tema.piso, giro: [-PI / 2, 0, 0] };
}

/** El aro blanco del hoyo y las rayitas que lo rodean */
function aroDelHoyo(): Pieza[] {
  const aro: Pieza = {
    forma: new THREE.TorusGeometry(HOYO.radio + 0.05, 0.075, 10, 56),
    color: BLANCO,
    lugar: [0, 0.03, HOYO.z],
    giro: [PI / 2, 0, 0],
    escala: [1, 1, 0.7]
  };
  const rayitas = Array.from({ length: 28 }, (_, i): Pieza => {
    const angulo = (i * TAU) / 28;
    return {
      forma: caja(0.2, 0.03, 0.1),
      color: BLANCO,
      lugar: [cos(angulo) * 1.28, 0.016, HOYO.z + sin(angulo) * 1.28],
      giro: [0, -angulo + PI / 2, 0]
    };
  });
  return [aro, ...rayitas];
}

/** Lo que se ve adentro del hoyo */
function ponerVaso(raiz: THREE.Object3D, { tema }: Taller) {
  const { radio, z } = HOYO;
  const vaso = fundir(
    [
      {
        forma: new THREE.CylinderGeometry(radio, radio, 1.7, 48, 1, true),
        color: tenir(tema.piso, FONDO_HOYO, 0.55),
        lugar: [0, -0.85, z]
      },
      {
        forma: new THREE.CircleGeometry(radio, 40),
        color: FONDO_HOYO,
        lugar: [0, -1.7, z],
        giro: [-PI / 2, 0, 0]
      }
    ],
    true
  );
  malla(raiz, vaso, matColor({ side: THREE.DoubleSide, roughness: 0.8 })).castShadow = false;
}

/** Dónde está cada torre del público: x, z, altura y ancho */
const TORRES_PUBLICO = [
  [-10.6, -1.6, -1.4, 3],
  [10.6, -1.8, -1, 3],
  [-10.2, -6.6, 1.1, 3.4],
  [10.4, -7, 1.6, 3.4],
  [-4.2, -9, 1.6, 3.4],
  [4.4, -9.4, 1.1, 3.4],
  [-14.6, -4.6, 0.2, 3.2],
  [14.8, -4.8, 0.6, 3.2]
];

/** El techo de la torre que está más cerca de un punto */
function altoDelPublico(x: number, z: number): number {
  const lejos = ([tx, tz]: number[]) => Math.hypot(x - tx, z - tz);
  return TORRES_PUBLICO.reduce((mejor, torre) => (lejos(torre) < lejos(mejor) ? torre : mejor))[2];
}

/** Devuelve dónde se para la gente */
export function ponerTorresDelPublico(raiz: THREE.Object3D, { tema, azar, pared }: Taller): V3[] {
  const piezas = TORRES_PUBLICO.flatMap(([x, z, y, ancho]): Pieza[] => {
    const color = tema.mono[(azar() * 3) | 0];
    return [
      { forma: bloque(ancho, 40, ancho, 0.1), color, lugar: [x, y - 20.02, z] },
      {
        forma: bloque(ancho + 0.12, 0.26, ancho + 0.12, 0.07),
        color: tenir(color, '#ffffff', 0.4),
        lugar: [x, y - 0.08, z]
      }
    ];
  });
  const torres = fundir(piezas, true);
  malla(raiz, tema.anime ? comoPared(torres, CLASE.casa, altoDelPublico) : dePista(torres), pared);
  return TORRES_PUBLICO.map(([x, z, y]) => ({ x, y: y + 0.06, z }));
}
