/* Naturaleza: plantas, piedras, nube y sol */
import * as THREE from 'three';
import { cilindro, cono, enRonda } from '../comun/piezas';
import { alternar, BLANCO, bloque, enFila, esfera, pieza } from './piezas';
import type { Adorno } from './tipos';

export const NATURALEZA: Record<string, Adorno> = {
  arbol: {
    nombre: 'Árbol',
    grupo: 'naturaleza',
    variantes: 4,
    radio: 1.3,
    armar: v => {
      const [a, b] = alternar(
        [
          ['#5fc046', '#86dc5c'],
          ['#ff9cc8', '#ffc4e0'],
          ['#ffb02e', '#ffd05a'],
          ['#3fae8a', '#74d8b4']
        ],
        v
      );
      return [
        pieza(cilindro(0.17, 0.25, 1.4, 10), '#9a5c34', 0, 0.7, 0),
        pieza(esfera(0.85, 14, 10), a, 0, 2, 0),
        pieza(esfera(0.62, 12, 9), a, 0.68, 1.75, 0.1),
        pieza(esfera(0.62, 12, 9), a, -0.66, 1.8, -0.1),
        pieza(esfera(0.6, 12, 9), b, 0.1, 2.6, 0.05),
        pieza(esfera(0.45, 12, 8), b, -0.35, 2.15, 0.55)
      ];
    }
  },
  pino: {
    nombre: 'Pino',
    grupo: 'naturaleza',
    variantes: 2,
    radio: 1.1,
    armar: v => {
      const c = alternar(['#3fa35a', '#5b8fe0'], v);
      return [
        pieza(cilindro(0.15, 0.19, 0.6, 8), '#9a5c34', 0, 0.3, 0),
        pieza(cono(1, 1.3, 12), c, 0, 1.15, 0),
        pieza(cono(0.8, 1.15, 12), c, 0, 1.85, 0),
        pieza(cono(0.56, 1, 12), c, 0, 2.5, 0)
      ];
    }
  },
  arbusto: {
    nombre: 'Arbusto',
    grupo: 'naturaleza',
    variantes: 3,
    radio: 0.9,
    armar: v => {
      const c = alternar(['#5fc046', '#3fae8a', '#ff9cc8'], v);
      return [
        pieza(esfera(0.5, 12, 8), c, 0, 0.36, 0),
        pieza(esfera(0.38, 12, 8), c, 0.5, 0.27, 0.05),
        pieza(esfera(0.4, 12, 8), c, -0.48, 0.28, 0),
        ...[
          [0.1, 0.7, 0.3],
          [-0.4, 0.5, 0.28],
          [0.5, 0.45, 0.3],
          [-0.05, 0.4, 0.48]
        ].map(([x, y, z]) =>
          pieza(esfera(0.07, 7, 5), alternar(['#ff5b6e', '#ffffff', '#ffd21f'], v), x, y, z)
        )
      ];
    }
  },
  ligustro: {
    nombre: 'Cerco verde',
    grupo: 'naturaleza',
    variantes: 1,
    radio: 1.3,
    armar: () => [
      bloque(2.6, 0.8, 0.7, '#57b840', 0, 0, 0, 0.14),
      ...enFila(4, 0.62, (x, i) => bloque(0.5, 0.18, 0.5, '#7fd455', x, 0.72 + (i % 2) * 0.03, 0, 0.07))
    ]
  },
  flores: {
    nombre: 'Flores',
    grupo: 'naturaleza',
    variantes: 3,
    radio: 0.6,
    armar: v =>
      [
        [-0.3, 0.1],
        [0.25, 0.2],
        [0, -0.25],
        [0.4, -0.2],
        [-0.4, -0.3]
      ].flatMap(([x, z], i) => {
        const h = 0.34 + ((i * 7) % 3) * 0.08;
        const c = alternar(
          [
            ['#ff5b6e', '#ffd21f'],
            ['#a47bea', '#ffffff'],
            ['#ff86bd', '#4fa8f0']
          ][v % 3],
          i
        );
        return [
          pieza(cilindro(0.025, 0.025, h, 5), '#4db04a', x, h / 2, z),
          ...enRonda(5, a =>
            pieza(esfera(0.075, 7, 5), c, x + Math.cos(a) * 0.085, h + 0.02, z + Math.sin(a) * 0.085)
          ),
          pieza(esfera(0.06, 7, 5), c === '#ffd21f' ? '#ff8a3d' : '#ffd21f', x, h + 0.05, z)
        ];
      })
  },
  roca: {
    nombre: 'Rocas',
    grupo: 'naturaleza',
    variantes: 2,
    radio: 0.8,
    armar: v => {
      const c = alternar(['#b9b4cc', '#d9a27a'], v);
      return [
        pieza(new THREE.DodecahedronGeometry(0.5, 0), c, 0, 0.3, 0, [0.3, 0.5, 0]),
        pieza(new THREE.DodecahedronGeometry(0.3, 0), c, 0.55, 0.18, 0.15, [0.8, 0.2, 0.4]),
        pieza(new THREE.DodecahedronGeometry(0.24, 0), c, -0.4, 0.14, 0.35, [0.1, 1, 0.3])
      ];
    }
  },
  nube: {
    nombre: 'Nube',
    grupo: 'naturaleza',
    variantes: 2,
    radio: 3,
    anima: 'flota',
    armar: v => {
      const c = alternar([BLANCO, '#ffe3f1'], v);
      return [
        pieza(esfera(1.3, 18, 12), c, 0, 0.3, 0),
        pieza(esfera(1, 16, 10), c, 1.3, 0, 0.1),
        pieza(esfera(1.05, 16, 10), c, -1.35, 0, 0),
        pieza(esfera(0.7, 14, 9), c, 2.2, -0.25, 0),
        pieza(esfera(0.7, 14, 9), c, -2.25, -0.25, 0.1),
        pieza(esfera(0.8, 14, 9), c, 0.5, 0.9, 0)
      ];
    }
  },
  sol: {
    nombre: 'Sol',
    grupo: 'naturaleza',
    variantes: 1,
    radio: 2.4,
    anima: 'gira',
    armar: () => [
      pieza(esfera(1.3, 22, 14), '#ffd21f'),
      ...enRonda(10, a =>
        pieza(cono(0.32, 0.8, 4), '#ffa51f', Math.cos(a) * 1.85, Math.sin(a) * 1.85, 0, [
          0,
          0,
          a - Math.PI / 2
        ])
      )
    ]
  }
};
