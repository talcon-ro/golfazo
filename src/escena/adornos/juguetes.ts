/* Juguetes y cosas de golf */
import * as THREE from 'three';
import { aLosLados, cilindro, cono, enRonda } from '../comun/piezas';
import { alternar, BLANCO, bloque, enFila, esfera, NEGRO, pieza, puerta, redondeada } from './piezas';
import type { Adorno } from './tipos';

export const JUGUETES: Record<string, Adorno> = {
  cubo: {
    nombre: 'Cubo',
    grupo: 'juguetes',
    variantes: 6,
    radio: 0.8,
    armar: v => [
      bloque(
        1,
        1,
        1,
        alternar(['#ff5b6e', '#4fa8f0', '#ffd21f', '#5fc95a', '#a47bea', '#ffffff'], v),
        0,
        0,
        0,
        0.08
      )
    ]
  },
  escalera: {
    nombre: 'Escalones',
    grupo: 'juguetes',
    variantes: 4,
    radio: 1.2,
    armar: v =>
      [0, 1, 2].map(i =>
        bloque(
          1.4,
          0.5 * (3 - i),
          0.6,
          alternar(['#ff5b6e', '#4fa8f0', '#ffd21f', '#a47bea'], v),
          0,
          0,
          -0.6 + i * 0.6,
          0.05
        )
      )
  },
  columna: {
    nombre: 'Columna',
    grupo: 'juguetes',
    variantes: 4,
    radio: 0.7,
    armar: v => {
      const c = alternar(['#ff5b6e', '#4fa8f0', '#8a5be0', '#5fc95a'], v);
      return [0, 1, 2, 3, 4]
        .map(i => pieza(cilindro(0.42, 0.42, 0.62, 20), i % 2 ? BLANCO : c, 0, 0.31 + i * 0.62, 0))
        .concat(pieza(esfera(0.5, 16, 10), '#ffd21f', 0, 3.4, 0));
    }
  },
  arco: {
    nombre: 'Arco',
    grupo: 'juguetes',
    variantes: 4,
    radio: 3.2,
    armar: v => {
      const c = alternar(['#ff5b6e', '#4fa8f0', '#8a5be0', '#ffd21f'], v);
      return [
        ...aLosLados(s => [
          bloque(0.7, 3.4, 0.7, c, s * 2.9, 0, 0, 0.08),
          bloque(0.9, 0.4, 0.9, BLANCO, s * 2.9, 3.3, 0, 0.06)
        ]),
        bloque(6.7, 0.8, 0.6, c, 0, 3.7, 0, 0.08),
        ...enFila(8, 0.78, (x, i) => pieza(esfera(0.13, 10, 7), i % 2 ? '#ffd21f' : BLANCO, x, 4.1, 0.33))
      ];
    }
  },
  bandera: {
    nombre: 'Banderín',
    grupo: 'juguetes',
    variantes: 5,
    radio: 0.6,
    armar: v => [
      pieza(cilindro(0.05, 0.05, 2.6, 8), BLANCO, 0, 1.3, 0),
      pieza(esfera(0.1, 10, 7), '#ffd21f', 0, 2.64, 0),
      pieza(
        new THREE.CylinderGeometry(0.62, 0.62, 0.08, 3).rotateX(Math.PI / 2).rotateZ(Math.PI / 2),
        alternar(['#ff5b6e', '#4fa8f0', '#ffd21f', '#5fc95a', '#a47bea'], v),
        0.36,
        2.2,
        0,
        undefined,
        [1.1, 0.8, 1]
      )
    ]
  },
  pelota: {
    nombre: 'Pelota gigante',
    grupo: 'juguetes',
    variantes: 6,
    radio: 1.1,
    armar: v => [
      pieza(
        esfera(1, 26, 18),
        alternar([BLANCO, '#ff5b6e', '#4fa8f0', '#ffd21f', '#5fc95a', '#a47bea'], v),
        0,
        1,
        0
      ),
      ...Array.from({ length: 60 }, (_, i) => {
        const y = 1 - (2 * (i + 0.5)) / 60;
        const r = Math.sqrt(1 - y * y);
        const a = i * 2.399963;
        return pieza(
          esfera(0.075, 6, 4),
          v % 6 ? BLANCO : '#d2d0e2',
          Math.cos(a) * r * 0.97,
          1 + y * 0.97,
          Math.sin(a) * r * 0.97
        );
      })
    ]
  },
  globos: {
    nombre: 'Globos',
    grupo: 'juguetes',
    variantes: 1,
    radio: 0.8,
    anima: 'flota',
    armar: () =>
      [
        ['#ff5b6e', -0.35, 2.3, 0],
        ['#4fa8f0', 0.35, 2.5, 0.1],
        ['#ffd21f', 0, 2.9, -0.1]
      ].flatMap(([c, x, y, z]) => [
        pieza(
          esfera(0.34, 14, 10),
          c as string,
          x as number,
          y as number,
          z as number,
          undefined,
          [1, 1.18, 1]
        ),
        pieza(
          cilindro(0.012, 0.012, y as number, 4),
          BLANCO,
          (x as number) / 2,
          (y as number) / 2,
          (z as number) / 2,
          [0, 0, -(x as number) / (y as number)]
        )
      ])
  },
  molino: {
    nombre: 'Molino',
    grupo: 'juguetes',
    variantes: 2,
    radio: 1.6,
    armar: v => {
      const c = alternar(['#ff9cc8', '#8ecbf7'], v);
      return [
        pieza(cilindro(0.8, 1.2, 3, 8), c, 0, 1.5, 0),
        pieza(cono(1.05, 1, 8), '#8a5be0', 0, 3.5, 0),
        ...puerta(0, 1.02, '#ffd21f').slice(0, 3),
        pieza(cilindro(0.14, 0.14, 0.5, 10), NEGRO, 0, 2.7, 0.9, [Math.PI / 2, 0, 0]),
        ...enRonda(4, a =>
          pieza(
            redondeada(0.42, 1.5, 0.08, 0.02),
            BLANCO,
            Math.cos(a + 0.5) * 0.95,
            2.7 + Math.sin(a + 0.5) * 0.95,
            1.1,
            [0, 0, a + 0.5 - Math.PI / 2]
          )
        )
      ];
    }
  }
};
