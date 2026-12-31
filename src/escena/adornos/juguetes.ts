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
    armar: variante => [
      bloque(
        1,
        1,
        1,
        alternar(['#e0797f', '#5ca8e7', '#e9cb66', '#7cc277', '#a083d6', '#ffffff'], variante),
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
    armar: variante =>
      [0, 1, 2].map(i =>
        bloque(
          1.4,
          0.5 * (3 - i),
          0.6,
          alternar(['#e0797f', '#5ca8e7', '#e9cb66', '#a083d6'], variante),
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
    armar: variante => {
      const c = alternar(['#e0797f', '#5ca8e7', '#846bbf', '#7cc277'], variante);
      return [0, 1, 2, 3, 4]
        .map(i => pieza(cilindro(0.42, 0.42, 0.62, 20), i % 2 ? BLANCO : c, 0, 0.31 + i * 0.62, 0))
        .concat(pieza(esfera(0.5, 16, 10), '#e9cb66', 0, 3.4, 0));
    }
  },
  arco: {
    nombre: 'Arco',
    grupo: 'juguetes',
    variantes: 4,
    radio: 3.2,
    armar: variante => {
      const c = alternar(['#e0797f', '#5ca8e7', '#846bbf', '#e9cb66'], variante);
      return [
        ...aLosLados(lado => [
          bloque(0.7, 3.4, 0.7, c, lado * 2.9, 0, 0, 0.08),
          bloque(0.9, 0.4, 0.9, BLANCO, lado * 2.9, 3.3, 0, 0.06)
        ]),
        bloque(6.7, 0.8, 0.6, c, 0, 3.7, 0, 0.08),
        ...enFila(8, 0.78, (x, i) => pieza(esfera(0.13, 10, 7), i % 2 ? '#e9cb66' : BLANCO, x, 4.1, 0.33))
      ];
    }
  },
  bandera: {
    nombre: 'Banderín',
    grupo: 'juguetes',
    variantes: 5,
    radio: 0.6,
    armar: variante => [
      pieza(cilindro(0.05, 0.05, 2.6, 8), BLANCO, 0, 1.3, 0),
      pieza(esfera(0.1, 10, 7), '#e9cb66', 0, 2.64, 0),
      pieza(
        new THREE.CylinderGeometry(0.62, 0.62, 0.08, 3).rotateX(Math.PI / 2).rotateZ(Math.PI / 2),
        alternar(['#e0797f', '#5ca8e7', '#e9cb66', '#7cc277', '#a083d6'], variante),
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
    armar: variante => [
      pieza(
        esfera(1, 26, 18),
        alternar([BLANCO, '#e0797f', '#5ca8e7', '#e9cb66', '#7cc277', '#a083d6'], variante),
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
          variante % 6 ? BLANCO : '#d2d0e2',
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
        ['#e0797f', -0.35, 2.3, 0],
        ['#5ca8e7', 0.35, 2.5, 0.1],
        ['#e9cb66', 0, 2.9, -0.1]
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
    armar: variante => {
      const c = alternar(['#d98ab0', '#8fb8d6'], variante);
      return [
        pieza(cilindro(0.8, 1.2, 3, 8), c, 0, 1.5, 0),
        pieza(cono(1.05, 1, 8), '#846bbf', 0, 3.5, 0),
        ...puerta(0, 1.02, '#e9cb66').slice(0, 3),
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
