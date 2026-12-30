/* Usina: torres, barriles y tableros */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { aLosLados, cilindro, enRonda, trasladar } from '../comun/piezas';
import {
  alternar,
  aro,
  BLANCO,
  bloque,
  enFila,
  esfera,
  METAL,
  NEGRO,
  pieza,
  redondeada,
  ventana
} from './piezas';
import type { Adorno } from './tipos';

export const USINA: Record<string, Adorno> = {
  torre: {
    nombre: 'Torre de la usina',
    grupo: 'usina',
    variantes: 3,
    radio: 3.4,
    armar: v => {
      const c = alternar(['#d9d4ea', '#ffe08a', '#bfe8d2'], v);
      const l = [
        [2.9, 0],
        [2.5, 1.4],
        [2.1, 3.2],
        [1.95, 4.8],
        [2.05, 6.2],
        [2.25, 7]
      ];
      const a = [
        [2.25, 7],
        [2.05, 7],
        [1.85, 6.2],
        [1.7, 5.4],
        [0, 5.2]
      ];
      return [
        pieza(
          new THREE.LatheGeometry(
            l.map(([x, y]) => new THREE.Vector2(x, y)),
            32
          ),
          c
        ),
        pieza(
          new THREE.LatheGeometry(
            a.map(([x, y]) => new THREE.Vector2(x, y)),
            32
          ),
          '#8d84ad'
        ),
        pieza(aro(2.16, 0.13, TAU, 36, 8), BLANCO, 0, 7, 0, [Math.PI / 2, 0, 0]),
        pieza(aro(2, 0.1, TAU, 36, 6), '#ff7fb6', 0, 5.2, 0, [Math.PI / 2, 0, 0]),
        pieza(aro(2.03, 0.1, TAU, 36, 6), '#ff7fb6', 0, 4.2, 0, [Math.PI / 2, 0, 0]),
        ...enRonda(10, angulo =>
          bloque(0.5, 0.7, 0.2, '#6d638f', Math.cos(angulo) * 2.76, 0, Math.sin(angulo) * 2.76, 0.04, [
            0,
            -angulo + Math.PI / 2,
            0
          ])
        )
      ];
    }
  },
  vapor: {
    nombre: 'Vapor',
    grupo: 'usina',
    variantes: 2,
    radio: 1.5,
    anima: 'vapor',
    armar: v => {
      const c = alternar([BLANCO, '#b6f27a'], v);
      return [
        pieza(esfera(0.9, 14, 10), c),
        pieza(esfera(0.62, 12, 8), c, 0.8, -0.1, 0.2),
        pieza(esfera(0.66, 12, 8), c, -0.75, 0.05, -0.1),
        pieza(esfera(0.5, 12, 8), c, 0.1, 0.5, 0.4)
      ];
    }
  },
  usina: {
    nombre: 'Edificio de la usina',
    grupo: 'usina',
    variantes: 1,
    radio: 4.4,
    armar: () => [
      bloque(6, 3, 4, '#a9d8c0', 0, 0, 0, 0.08),
      bloque(6.2, 0.3, 4.2, BLANCO, 0, 0, 0, 0.05),
      bloque(6.3, 0.3, 4.3, '#6d638f', 0, 3, 0, 0.05),
      pieza(cilindro(0.4, 0.5, 4.4, 16), '#ff7fb6', -2, 4.6, -0.6),
      pieza(cilindro(0.42, 0.42, 0.5, 16), BLANCO, -2, 6, -0.6),
      pieza(cilindro(0.4, 0.5, 3.4, 16), '#ff7fb6', -0.8, 4.2, -0.6),
      pieza(cilindro(0.42, 0.42, 0.5, 16), BLANCO, -0.8, 5.2, -0.6),
      pieza(new THREE.SphereGeometry(1.2, 22, 10, 0, TAU, 0, Math.PI / 2), '#ffd21f', 1.6, 3.3, 0),
      ...enFila(4, 1.35, x => ventana(x, 1.9, 2, 0.8, 0.8, '#b6f27a')),
      bloque(1.1, 1.3, 0.1, '#6d638f', 0, 0, 2, 0.03)
    ]
  },
  barril: {
    nombre: 'Barril verde',
    grupo: 'usina',
    variantes: 3,
    radio: 0.55,
    armar: v => {
      const c = alternar(['#ffd21f', '#8a5be0', '#4fa8f0'], v);
      return [
        pieza(cilindro(0.42, 0.42, 1.05, 20), c, 0, 0.53, 0),
        ...[0.12, 0.53, 0.95].map(y =>
          pieza(aro(0.42, 0.05, TAU, 22, 6), NEGRO, 0, y, 0, [Math.PI / 2, 0, 0])
        ),
        pieza(cilindro(0.36, 0.36, 0.06, 20), '#8dff3a', 0, 1.05, 0),
        pieza(esfera(0.14, 10, 7), '#8dff3a', 0.12, 1.08, 0.05),
        pieza(esfera(0.1, 10, 7), '#c8ff7a', -0.14, 1.08, -0.06),
        pieza(cilindro(0.2, 0.2, 0.03, 3), NEGRO, 0, 0.74, 0.42, [Math.PI / 2, 0, 0])
      ];
    }
  },
  cano: {
    nombre: 'Caño',
    grupo: 'usina',
    variantes: 3,
    radio: 1.2,
    armar: v => {
      const c = alternar(['#5fc95a', '#ff7fb6', '#4fa8f0'], v);
      return [
        pieza(cilindro(0.32, 0.32, 1.3, 18), c, -0.7, 0.65, 0),
        pieza(aro(0.32, 0.32, Math.PI, 20, 14), c, 0, 1.3, 0, undefined, [2.19, 1.6, 1]),
        pieza(cilindro(0.32, 0.32, 1.3, 18), c, 0.7, 0.65, 0),
        ...aLosLados(s => [
          pieza(cilindro(0.42, 0.42, 0.2, 18), c, s * 0.7, 0.1, 0),
          pieza(cilindro(0.4, 0.4, 0.16, 18), c, s * 0.7, 1.2, 0)
        ]),
        pieza(aro(0.26, 0.06, TAU, 18), '#ff4a4a', 0, 1.62, 0.42),
        pieza(cilindro(0.05, 0.05, 0.3, 8), METAL, 0, 1.62, 0.3, [Math.PI / 2, 0, 0])
      ];
    }
  },
  consola: {
    nombre: 'Tablero de control',
    grupo: 'usina',
    variantes: 1,
    radio: 1.3,
    armar: () => [
      bloque(2.4, 0.9, 0.9, '#7f8bb8', 0, 0, 0, 0.06),
      pieza(redondeada(2.4, 0.12, 1, 0.04), '#c9cfe6', 0, 0.98, 0.02, [0.35, 0, 0]),
      bloque(2.4, 1.1, 0.3, '#7f8bb8', 0, 0.9, -0.4, 0.05),
      ...enFila(3, 0.72, (x, i) =>
        bloque(0.58, 0.5, 0.08, alternar(['#8dff3a', '#ffd21f', '#8fe8ff'], i), x, 1.24, -0.24, 0.04)
      ),
      ...enFila(7, 0.3, (x, i) =>
        pieza(
          cilindro(0.07, 0.07, 0.1, 10),
          alternar(['#ff4a4a', '#ffd21f', '#5fc95a', '#ffffff'], i),
          x,
          1.05,
          0.1 + (i % 2) * 0.18,
          [0.35, 0, 0]
        )
      ),
      pieza(cilindro(0.03, 0.03, 0.34, 6), METAL, 0.95, 1.1, 0.3, [0.7, 0, 0]),
      pieza(esfera(0.09, 10, 7), '#ff4a4a', 0.95, 1.23, 0.42)
    ]
  },
  tanque: {
    nombre: 'Tanque',
    grupo: 'usina',
    variantes: 3,
    radio: 1.8,
    armar: v => {
      const c = alternar(['#ff9a4d', '#8ecbf7', '#c3a4f0'], v);
      return [
        ...enRonda(4, a =>
          pieza(cilindro(0.1, 0.1, 1.4, 8), METAL, Math.cos(a + 0.78) * 1.1, 0.7, Math.sin(a + 0.78) * 1.1)
        ),
        pieza(cilindro(1.35, 1.35, 2, 26), c, 0, 2.2, 0),
        pieza(
          new THREE.SphereGeometry(1.35, 26, 8, 0, TAU, 0, Math.PI / 2),
          c,
          0,
          3.2,
          0,
          undefined,
          [1, 0.5, 1]
        ),
        pieza(cilindro(1.37, 1.37, 0.5, 26), BLANCO, 0, 2.3, 0),
        pieza(aro(1.36, 0.07, TAU, 28, 6), '#6d638f', 0, 1.25, 0, [Math.PI / 2, 0, 0]),
        pieza(cilindro(0.2, 0.2, 0.4, 12), '#6d638f', 0, 4, 0)
      ];
    }
  },
  /** Solo existe como obstáculo: ver aspectos.ts */
  barriles: {
    nombre: 'Barriles',
    grupo: 'usina',
    variantes: 3,
    radio: 1.1,
    armar: v => aLosLados(lado => trasladar(USINA.barril.armar(v + (lado > 0 ? 1 : 0)), lado * 0.46, 0, 0))
  }
};
