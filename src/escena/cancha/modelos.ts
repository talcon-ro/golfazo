/* Formas de los mecanismos: bumper, saltador, eje, hélice y su aro */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../comun/numeros';
import { MEDIDAS } from '../../configuracion/medidas';
import { caja, cilindro, fundir, type Pieza } from '../comun/piezas';

/** Botón de pinball: base clara, faldón grueso de color y tapa casi plana con un aro fino. Más bajo que una pelota */
export const gBumper = (a: string, b: string) => {
  const R = MEDIDAS.RADIO_BUMPER;
  const H = MEDIDAS.ALTO_BUMPER;
  const V = (l: number[][]) =>
    new THREE.LatheGeometry(
      l.map(([x, y]) => new THREE.Vector2(x, y)),
      40
    );
  return fundir(
    [
      {
        forma: V([
          [R * 1.06, 0],
          [R * 1.06, 0.045],
          [R * 1.02, 0.065],
          [R * 0.86, 0.07]
        ]),
        color: b
      },
      { forma: cilindro(R * 0.8, R * 0.84, 0.08, 36), color: b, lugar: [0, 0.1, 0] },
      {
        forma: V([
          [R * 0.78, H * 0.36],
          [R * 0.94, H * 0.38],
          [R, H * 0.5],
          [R, H * 0.68],
          [R * 0.95, H * 0.84],
          [R * 0.86, H * 0.92]
        ]),
        color: new THREE.Color(a).multiplyScalar(0.78)
      },
      {
        forma: V([
          [R * 0.87, H * 0.91],
          [R * 0.8, H * 0.97],
          [R * 0.72, H * 0.97]
        ]),
        color: b
      },
      {
        forma: V([
          [R * 0.73, H * 0.96],
          [R * 0.6, H],
          [0.001, H]
        ]),
        color: a
      }
    ],
    true
  );
};
/** Placa cuadrada con el dibujo de un resorte. No señala para ningún lado: la pelota salta para donde venía */
export const gSaltador = (a: string, b: string) => {
  const l: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const q = i / 60;
    const f = q * TAU * 2.6 + 0.4;
    l.push(new THREE.Vector3(Math.cos(f) * 0.46, 0, -0.2 + q * 0.36 + Math.sin(f) * 0.23));
  }

  return fundir(
    [
      { forma: new RoundedBoxGeometry(1.6, 0.07, 1.6, 2, 0.03), color: b, lugar: [0, 0.035, 0] },
      {
        forma: new RoundedBoxGeometry(1.52, 0.07, 1.52, 2, 0.03),
        color: new THREE.Color(a).multiplyScalar(0.7),
        lugar: [0, 0.07, 0]
      },
      { forma: new RoundedBoxGeometry(1.44, 0.05, 1.44, 2, 0.02), color: b, lugar: [0, 0.1, 0] },
      { forma: new RoundedBoxGeometry(1.32, 0.05, 1.32, 2, 0.02), color: a, lugar: [0, 0.112, 0] },
      {
        forma: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), 90, 0.026, 6),
        color: b,
        lugar: [0, 0.14, 0]
      }
    ],
    true
  );
};

/** Barra redonda de un molinete, de largo 1: se estira al ponerla */
export const gBarra = () => {
  const barra = cilindro(MEDIDAS.RADIO_ASPA, MEDIDAS.RADIO_ASPA, 1, 14);
  barra.rotateZ(Math.PI / 2).translate(0.5, 0, 0);
  return barra;
};

/** El eje del molinete */
export const gEje = (base: string, color: string) =>
  fundir(
    [
      {
        forma: cilindro(MEDIDAS.RADIO_EJE, MEDIDAS.RADIO_EJE + 0.05, 0.52, 20),
        color: base,
        lugar: [0, 0.26, 0]
      },
      {
        forma: cilindro(MEDIDAS.RADIO_EJE * 0.8, MEDIDAS.RADIO_EJE, 0.1, 20),
        color: color,
        lugar: [0, 0.57, 0]
      },
      { forma: new THREE.SphereGeometry(0.12, 14, 10), color: '#ffffff', lugar: [0, 0.64, 0] }
    ],
    true
  );

/** Hélice de ventilador: cinco palas amarillas */
export const gPalas = () => {
  const piezas = Array.from({ length: 5 }, (_, i): Pieza => {
    const a = (i * TAU) / 5;
    return {
      forma: new THREE.SphereGeometry(0.4, 12, 8),
      color: i % 2 ? '#f1ce70' : '#e8b059',
      lugar: [0, Math.sin(a) * 0.58, Math.cos(a) * 0.58],
      giro: [-a, 0, 0.38],
      escala: [0.09, 0.62, 1.22]
    };
  });
  piezas.push({ forma: new THREE.SphereGeometry(0.2, 14, 10), color: '#ffffff', escala: [0.9, 1, 1] });
  return fundir(piezas, true);
};

/** El aro que protege la hélice, sobre su torre */
export const gGuarda = (base: string, torre: string) =>
  fundir(
    [
      { forma: new THREE.TorusGeometry(1.12, 0.06, 8, 36), color: '#ffffff', giro: [0, Math.PI / 2, 0] },
      {
        forma: new THREE.TorusGeometry(0.62, 0.025, 6, 30),
        color: '#ffffff',
        lugar: [-0.16, 0, 0],
        giro: [0, Math.PI / 2, 0]
      },
      { forma: caja(0.05, 2.2, 0.05), color: '#ffffff', lugar: [-0.18, 0, 0] },
      { forma: caja(0.05, 0.05, 2.2), color: '#ffffff', lugar: [-0.18, 0, 0] },
      { forma: cilindro(0.13, 0.16, 0.5, 12), color: base, lugar: [-0.04, -1.3, 0] },
      { forma: new RoundedBoxGeometry(1.1, 40, 1.1, 2, 0.08), color: torre, lugar: [-0.04, -21.5, 0] }
    ],
    true
  );
