/* Usina: torres, barriles y tableros */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { aLosLados, caja, cilindro, enRonda, trasladar } from '../comun/piezas';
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
    armar: variante => {
      const c = alternar(['#bab7c3', '#c9bfa0', '#aebcae'], variante);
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
          '#7c7886'
        ),
        pieza(aro(2.2, 0.1, TAU, 36, 6), c, 0, 7, 0, [Math.PI / 2, 0, 0]),
        // manchas de humedad y grietas, como trazos sueltos
        ...enRonda(9, (angulo, i) => {
          const y = 1.6 + ((i * 1.7) % 4.6);
          const lejos = 2.5 - Math.sin((Math.min(y, 5) / 5) * 1.5) * 0.52;
          return pieza(
            caja(0.03, 0.5 + (i % 3) * 0.3, 0.03),
            '#6f6b78',
            Math.cos(angulo) * lejos,
            y,
            Math.sin(angulo) * lejos
          );
        }),
        ...enRonda(10, angulo =>
          bloque(0.5, 0.7, 0.2, '#6f6b78', Math.cos(angulo) * 2.76, 0, Math.sin(angulo) * 2.76, 0.04, [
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
    armar: variante => {
      const c = alternar(['#efedf4', '#c9e27a'], variante);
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
      bloque(6, 3, 4, '#b5bb95', 0, 0, 0, 0.08),
      bloque(6.2, 0.3, 4.2, BLANCO, 0, 0, 0, 0.05),
      bloque(6.3, 0.3, 4.3, '#6f6b78', 0, 3, 0, 0.05),
      pieza(cilindro(0.4, 0.5, 4.4, 16), '#c98a6a', -2, 4.6, -0.6),
      pieza(cilindro(0.42, 0.42, 0.5, 16), BLANCO, -2, 6, -0.6),
      pieza(cilindro(0.4, 0.5, 3.4, 16), '#c98a6a', -0.8, 4.2, -0.6),
      pieza(cilindro(0.42, 0.42, 0.5, 16), BLANCO, -0.8, 5.2, -0.6),
      pieza(new THREE.SphereGeometry(1.2, 22, 10, 0, TAU, 0, Math.PI / 2), '#bab7c3', 1.6, 3.3, 0),
      ...enFila(4, 1.35, x => ventana(x, 1.9, 2, 0.8, 0.8, '#c9e27a')),
      bloque(1.1, 1.3, 0.1, '#6f6b78', 0, 0, 2, 0.03)
    ]
  },
  barril: {
    nombre: 'Barril verde',
    grupo: 'usina',
    variantes: 3,
    radio: 0.55,
    armar: variante => {
      const c = alternar(['#d9b13f', '#8f8a9c', '#c9743f'], variante);
      return [
        pieza(cilindro(0.42, 0.42, 1.05, 20), c, 0, 0.53, 0),
        ...[0.12, 0.53, 0.95].map(y =>
          pieza(aro(0.42, 0.05, TAU, 22, 6), NEGRO, 0, y, 0, [Math.PI / 2, 0, 0])
        ),
        pieza(cilindro(0.36, 0.36, 0.06, 20), '#a6d83a', 0, 1.05, 0),
        pieza(esfera(0.14, 10, 7), '#a6d83a', 0.12, 1.08, 0.05),
        pieza(esfera(0.1, 10, 7), '#cdeb7f', -0.14, 1.08, -0.06),
        pieza(cilindro(0.2, 0.2, 0.03, 3), NEGRO, 0, 0.74, 0.42, [Math.PI / 2, 0, 0])
      ];
    }
  },
  cano: {
    nombre: 'Caño',
    grupo: 'usina',
    variantes: 3,
    radio: 1.2,
    armar: variante => {
      const c = alternar(['#7fa05a', '#c98a6a', '#7f9fb8'], variante);
      return [
        pieza(cilindro(0.32, 0.32, 1.3, 18), c, -0.7, 0.65, 0),
        pieza(aro(0.32, 0.32, Math.PI, 20, 14), c, 0, 1.3, 0, undefined, [2.19, 1.6, 1]),
        pieza(cilindro(0.32, 0.32, 1.3, 18), c, 0.7, 0.65, 0),
        ...aLosLados(lado => [
          pieza(cilindro(0.42, 0.42, 0.2, 18), c, lado * 0.7, 0.1, 0),
          pieza(cilindro(0.4, 0.4, 0.16, 18), c, lado * 0.7, 1.2, 0)
        ]),
        pieza(aro(0.26, 0.06, TAU, 18), '#c9433d', 0, 1.62, 0.42),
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
      bloque(2.4, 0.9, 0.9, '#8a96a6', 0, 0, 0, 0.06),
      pieza(redondeada(2.4, 0.12, 1, 0.04), '#b9c0c9', 0, 0.98, 0.02, [0.35, 0, 0]),
      bloque(2.4, 1.1, 0.3, '#8a96a6', 0, 0.9, -0.4, 0.05),
      ...enFila(3, 0.72, (x, i) =>
        bloque(0.58, 0.5, 0.08, alternar(['#a6d83a', '#d9b13f', '#8fd0d6'], i), x, 1.24, -0.24, 0.04)
      ),
      ...enFila(7, 0.3, (x, i) =>
        pieza(
          cilindro(0.07, 0.07, 0.1, 10),
          alternar(['#c9433d', '#d9b13f', '#7fae5a', '#ffffff'], i),
          x,
          1.05,
          0.1 + (i % 2) * 0.18,
          [0.35, 0, 0]
        )
      ),
      pieza(cilindro(0.03, 0.03, 0.34, 6), METAL, 0.95, 1.1, 0.3, [0.7, 0, 0]),
      pieza(esfera(0.09, 10, 7), '#c9433d', 0.95, 1.23, 0.42)
    ]
  },
  tanque: {
    nombre: 'Tanque',
    grupo: 'usina',
    variantes: 3,
    radio: 1.8,
    armar: variante => {
      const c = alternar(['#cf8a55', '#a9b4c0', '#b5bb95'], variante);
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
        pieza(aro(1.36, 0.07, TAU, 28, 6), '#6f6b78', 0, 1.25, 0, [Math.PI / 2, 0, 0]),
        pieza(cilindro(0.2, 0.2, 0.4, 12), '#6f6b78', 0, 4, 0)
      ];
    }
  },
  /** Solo existe como obstáculo: ver aspectos.ts */
  barriles: {
    nombre: 'Barriles',
    grupo: 'usina',
    variantes: 3,
    radio: 1.1,
    armar: variante =>
      aLosLados(lado => trasladar(USINA.barril.armar(variante + (lado > 0 ? 1 : 0)), lado * 0.46, 0, 0))
  }
};
