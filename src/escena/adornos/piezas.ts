/* Piezas con que se arman los adornos. Apoyan en y = 0 y miran hacia +z, que es de donde viene la pelota cuando el giro es 0 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../comun/numeros';
import { aLosLados, caja, enRonda, type Pieza, type Trio } from '../comun/piezas';

/* ---- colores que se repiten ---- */

export const NEGRO = '#1c1626';
export const BLANCO = '#ffffff';
export const VIDRIO = '#9fe0ff';
export const MADERA = '#b9703c';
export const METAL = '#aab3c8';
/** Los baños de las rosquillas */
export const BANOS = ['#e689b2', '#a083d6', '#7fdcc0', '#7a4526', '#fff3d6'];
export const AUTOS = ['#e0797f', '#5ca8e7', '#e9cb66', '#846bbf', '#7cc277'];

/** El que toca de la lista. Cuando se termina, vuelve a empezar */
export const alternar = <T>(lista: T[], i: number) =>
  lista[((i % lista.length) + lista.length) % lista.length];

/* ---- formas ---- */

/** Caja con los cantos redondeados */
export const redondeada = (ancho: number, alto: number, largo: number, canto = 0.06) =>
  new RoundedBoxGeometry(ancho, alto, largo, 1, Math.min(canto, ancho / 2.2, alto / 2.2, largo / 2.2));

export const esfera = (radio: number, gajos = 14, anillos = 10) =>
  new THREE.SphereGeometry(radio, gajos, anillos);

/** angulo: hasta dónde llega la vuelta */
export const aro = (radio: number, grosor: number, angulo = TAU, tramos = 24, caras = 8) =>
  new THREE.TorusGeometry(radio, grosor, caras, tramos, angulo);

export const ovalo = (radioX: number, radioZ: number) => {
  const forma = new THREE.Shape();
  forma.absellipse(0, 0, radioX, radioZ, 0, TAU, false, 0);
  return forma;
};

/** (x, z) es el centro */
export const rectangulo = (ancho: number, largo: number, x = 0, z = 0) => {
  const forma = new THREE.Shape();
  forma.moveTo(x - ancho / 2, -z - largo / 2);
  forma.lineTo(x + ancho / 2, -z - largo / 2);
  forma.lineTo(x + ancho / 2, -z + largo / 2);
  forma.lineTo(x - ancho / 2, -z + largo / 2);
  return forma;
};

/* ---- piezas pintadas y en su lugar ---- */

/** Cualquier forma, con su centro en (x, y, z) */
export const pieza = (
  forma: THREE.BufferGeometry,
  color: THREE.ColorRepresentation,
  x = 0,
  y = 0,
  z = 0,
  giro?: Trio,
  escala?: Trio | number
): Pieza => ({ forma: forma, color: color, lugar: [x, y, z], giro: giro, escala: escala });

/** Caja apoyada: (x, y, z) es el centro de la base */
export const bloque = (
  ancho: number,
  alto: number,
  largo: number,
  color: THREE.ColorRepresentation,
  x = 0,
  y = 0,
  z = 0,
  canto = 0.06,
  giro?: Trio
): Pieza => pieza(redondeada(ancho, alto, largo, canto), color, x, y + alto / 2, z, giro);

/** Techo a dos aguas: frente triangular hacia ±z */
export const techo = (
  ancho: number,
  alto: number,
  largo: number,
  color: string,
  x: number,
  y: number,
  z: number,
  giro?: Trio
): Pieza => {
  const frente = new THREE.Shape();
  frente.moveTo(-ancho / 2, 0);
  frente.lineTo(ancho / 2, 0);
  frente.lineTo(0, alto);
  frente.closePath();
  const forma = new THREE.ExtrudeGeometry(frente, { depth: largo, bevelEnabled: false });
  return pieza(forma.translate(0, 0, -largo / 2), color, x, y, z, giro);
};

/** Figura plana acostada en el piso. Las de capa más alta tapan a las otras */
export const pintura = (forma: THREE.Shape, color: string, capa = 0, curvas = 14): Pieza => ({
  forma: new THREE.ShapeGeometry(forma, curvas).rotateX(-Math.PI / 2),
  color: color,
  lugar: [0, 0.012 + capa * 0.014, 0]
});

/* ---- repetir ---- */

/** Una al lado de la otra, con la fila centrada en 0 */
export const enFila = (
  cuantas: number,
  paso: number,
  armar: (x: number, i: number) => Pieza | Pieza[]
): Pieza[] => Array.from({ length: cuantas }, (_, i) => armar((i - (cuantas - 1) / 2) * paso, i)).flat();

/* ---- partes que usan varios adornos ---- */

/** Ventana con marco gordo y cortinas */
export const ventana = (
  x: number,
  y: number,
  z: number,
  ancho = 1.1,
  alto = 1.1,
  cortinas = '#edd06e',
  giro?: Trio
): Pieza[] => {
  const angulo = giro?.[1] ?? 0;
  const c = Math.cos(angulo);
  const s = Math.sin(angulo);
  /** al costado, hacia arriba y hacia afuera de la ventana, aunque esté girada */
  const en = (costado: number, sube: number, sale: number): Trio => [
    x + costado * c + sale * s,
    y + sube,
    z - costado * s + sale * c
  ];
  return [
    {
      forma: redondeada(ancho + 0.26, alto + 0.26, 0.14, 0.04),
      color: BLANCO,
      lugar: en(0, 0, 0),
      giro: giro
    },
    { forma: caja(ancho, alto, 0.1), color: VIDRIO, lugar: en(0, 0, 0.04), giro: giro },
    ...aLosLados(lado => ({
      forma: caja(ancho * 0.24, alto, 0.06),
      color: cortinas,
      lugar: en(lado * ancho * 0.38, 0, 0.08),
      giro: giro
    })),
    { forma: caja(0.07, alto, 0.06), color: BLANCO, lugar: en(0, 0, 0.09), giro: giro },
    {
      forma: redondeada(ancho + 0.5, 0.14, 0.3, 0.04),
      color: BLANCO,
      lugar: en(0, -alto / 2 - 0.14, 0.08),
      giro: giro
    }
  ];
};

export const puerta = (x: number, z: number, color: string): Pieza[] => [
  bloque(1.3, 2.05, 0.16, BLANCO, x, 0, z, 0.04),
  bloque(1.02, 1.86, 0.14, color, x, 0, z + 0.05, 0.04),
  pieza(esfera(0.07, 8, 6), '#e9cb66', x + 0.34, 0.95, z + 0.15),
  bloque(1.7, 0.18, 0.8, '#d9d6e6', x, 0, z + 0.4, 0.04)
];

const GRANAS = ['#ffffff', '#e9cb66', '#4eb9e9', '#8dca79', '#e0797f', '#997ed5'];

/** Rosquilla parada, con baño y granas */
export const rosca = (radio: number, grosor: number, bano: string, masa = '#e0a458'): Pieza[] => [
  pieza(aro(radio, grosor, TAU, 36, 14), masa, 0, 0, 0),
  pieza(aro(radio, grosor * 1.04, TAU, 36, 14), bano, 0, 0, grosor * 0.16, undefined, [1, 1, 0.9]),
  ...enRonda(22, (angulo, i) => {
    const hilera = (i % 3) - 1;
    const lejos = radio + hilera * grosor * 0.5;
    const sale = grosor * (0.16 + 0.94 * Math.sqrt(1 - (hilera * 0.48) ** 2));
    return pieza(
      new THREE.CapsuleGeometry(grosor * 0.07, grosor * 0.24, 2, 6),
      alternar(GRANAS, i * 5 + (i >> 2)),
      Math.cos(angulo) * lejos,
      Math.sin(angulo) * lejos,
      sale * 0.98,
      [0, 0, i * 2.4]
    );
  })
];
