/* Escuela y plaza */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { aLosLados, caja, cilindro, cono, trasladar } from '../comun/piezas';
import {
  alternar,
  aro,
  BLANCO,
  bloque,
  enFila,
  esfera,
  follaje,
  MADERA,
  METAL,
  NEGRO,
  pieza,
  rayita,
  redondeada,
  ventana,
  VIDRIO
} from './piezas';
import type { Adorno } from './tipos';

export const ESCUELA: Record<string, Adorno> = {
  escuela: {
    nombre: 'Escuela',
    grupo: 'escuela',
    variantes: 2,
    radio: 6,
    armar: variante => {
      const c = alternar(['#dba883', '#cbb98f'], variante);
      const lila = '#9a72b0';
      return [
        pieza(caja(10, 3.4, 4), c, 0, 1.7, 0),
        pieza(caja(10.2, 0.24, 4.2), lila, 0, 3.45, 0),
        pieza(caja(3.4, 5, 4.6), c, 0, 2.5, 0.1),
        pieza(caja(3.6, 0.26, 4.8), lila, 0, 5.05, 0.1),
        // columnas que suben más que el techo
        ...aLosLados(lado => [
          pieza(caja(0.42, 5.7, 0.4), lila, lado * 1.62, 2.85, 2.36),
          pieza(caja(0.3, 5.3, 0.34), lila, lado * 1.24, 2.65, 2.42),
          pieza(caja(0.34, 3.9, 0.34), lila, lado * 4.9, 1.95, 1.94)
        ]),
        pieza(cilindro(0.55, 0.55, 0.12, 22), BLANCO, 0, 4.05, 2.44, [Math.PI / 2, 0, 0]),
        pieza(aro(0.56, 0.06, TAU, 22, 6), lila, 0, 4.05, 2.48),
        pieza(caja(0.06, 0.36, 0.04), NEGRO, 0, 4.2, 2.52),
        pieza(caja(0.26, 0.06, 0.04), NEGRO, 0.1, 4.03, 2.52),
        pieza(caja(2, 2.3, 0.16), MADERA, 0, 1.15, 2.4),
        ...aLosLados(lado => [
          pieza(caja(0.72, 1.7, 0.12), VIDRIO, lado * 0.44, 1.2, 2.46),
          rayita(0.6, lado * 0.44, 1.35, 2.53, [0, 0, 0.9], BLANCO)
        ]),
        ...[0, 1].map(i =>
          pieza(caja(2.6 - i * 0.3, 0.16, 1 - i * 0.35), '#bdbac4', 0, 0.08 + i * 0.16, 2.8)
        ),
        ...[-4, -2.6, 2.6, 4].flatMap(x => ventana(x, 1.95, 2, 0.95, 1.3, VIDRIO, undefined, lila)),
        ...aLosLados(lado =>
          trasladar(
            follaje(
              [
                [-0.6, 0.28, 0, 0.42],
                [0, 0.34, 0.05, 0.46],
                [0.62, 0.28, 0, 0.42]
              ],
              '#3f7f58'
            ),
            lado * 3.3,
            0,
            2.55
          )
        ),
        pieza(cilindro(0.05, 0.05, 2.6, 8), METAL, 0, 6.4, 0.1),
        pieza(caja(1.1, 0.6, 0.05), '#4fae74', 0.6, 7.3, 0.1),
        pieza(esfera(0.1, 8, 6), '#d9b65a', 0, 7.75, 0.1)
      ];
    }
  },
  locker: {
    nombre: 'Armarios',
    grupo: 'escuela',
    variantes: 3,
    radio: 1.3,
    armar: variante => {
      const c = alternar(['#7fa9a6', '#b98ac0', '#cfa65a'], variante);
      return [
        bloque(2.4, 2.1, 0.7, c, 0, 0, 0, 0.04),
        ...enFila(4, 0.58, (x, i) => [
          bloque(
            0.5,
            1.84,
            0.08,
            i % 2 ? c : new THREE.Color(c).lerp(new THREE.Color('#fff'), 0.12),
            x,
            0.12,
            0.34,
            0.03
          ),
          ...[1.55, 1.65, 1.75].map(y => pieza(caja(0.28, 0.035, 0.03), NEGRO, x, y, 0.39)),
          bloque(0.07, 0.2, 0.07, '#d9b65a', x + 0.16, 0.9, 0.38, 0.02)
        ])
      ];
    }
  },
  pizarron: {
    nombre: 'Pizarrón',
    grupo: 'escuela',
    variantes: 1,
    radio: 1.8,
    armar: () => [
      bloque(3.4, 2, 0.16, MADERA, 0, 0.9, 0, 0.05),
      bloque(3.1, 1.7, 0.12, '#3f7d5c', 0, 1.05, 0.05, 0.03),
      ...aLosLados(lado => bloque(0.16, 2.9, 0.16, MADERA, lado * 1.4, 0, -0.08, 0.03)),
      bloque(2, 0.1, 0.24, MADERA, 0, 0.86, 0.14, 0.03),
      bloque(0.24, 0.07, 0.07, BLANCO, 0.4, 0.96, 0.2, 0.02),
      pieza(aro(0.26, 0.025, TAU, 20, 5), BLANCO, -0.9, 1.95, 0.12),
      pieza(cilindro(0.02, 0.02, 0.7, 5), BLANCO, 0.1, 2.05, 0.12),
      pieza(cono(0.14, 0.3, 3), BLANCO, 0.24, 2.3, 0.12, [0, 0, -Math.PI / 2], [1, 1, 0.1]),
      ...enFila(5, 0.22, x => pieza(caja(0.12, 0.035, 0.02), BLANCO, x - 0.4, 1.62, 0.12)),
      ...[1.95, 1.6].map(y => pieza(caja(0.6, 0.035, 0.02), '#d9b65a', 1, y, 0.12))
    ]
  },
  pupitre: {
    nombre: 'Pupitre',
    grupo: 'escuela',
    variantes: 2,
    radio: 0.8,
    armar: variante => [
      bloque(1.2, 0.12, 0.8, '#cf9a55', 0, 0.72, 0, 0.04),
      bloque(1.1, 0.2, 0.7, METAL, 0, 0.54, 0, 0.03),
      ...aLosLados(lado => [
        pieza(cilindro(0.04, 0.04, 0.6, 6), METAL, lado * 0.5, 0.3, 0.3),
        pieza(cilindro(0.04, 0.04, 0.6, 6), METAL, lado * 0.5, 0.3, -0.3)
      ]),
      bloque(0.4, 0.06, 0.3, alternar(['#c9655a', '#6f9fc9'], variante), -0.2, 0.84, 0.05, 0.02),
      pieza(esfera(0.1, 10, 7), '#c9433d', 0.36, 0.92, -0.15)
    ]
  },
  colectivo: {
    nombre: 'Colectivo escolar',
    grupo: 'escuela',
    variantes: 1,
    radio: 2.4,
    armar: () => [
      bloque(4.4, 1.35, 1.6, '#e3a52f', -0.2, 0.34, 0, 0.16),
      bloque(0.8, 0.85, 1.5, '#e3a52f', 2.1, 0.34, 0, 0.14),
      bloque(4.2, 0.1, 1.62, NEGRO, -0.2, 0.78, 0, 0.02),
      ...aLosLados(lado =>
        enFila(5, 0.74, x => bloque(0.56, 0.5, 0.06, VIDRIO, x - 0.3, 1.02, lado * 0.8, 0.03))
      ),
      bloque(0.06, 0.55, 1.3, VIDRIO, 2.02, 1, 0, 0.03),
      ...aLosLados(lado =>
        [-1.6, 1.5].flatMap(x => [
          pieza(cilindro(0.36, 0.36, 0.24, 18), NEGRO, x, 0.36, lado * 0.72, [Math.PI / 2, 0, 0]),
          pieza(cilindro(0.17, 0.17, 0.26, 12), '#d5d3da', x, 0.36, lado * 0.72, [Math.PI / 2, 0, 0])
        ])
      ),
      ...aLosLados(lado => [
        pieza(esfera(0.13, 10, 7), '#f3e3a0', 2.48, 0.82, lado * 0.5),
        pieza(esfera(0.1, 10, 7), '#c9433d', 1.7, 1.78, lado * 0.55)
      ]),
      bloque(0.14, 0.2, 1.6, NEGRO, 2.5, 0.34, 0, 0.04)
    ]
  },
  tobogan: {
    nombre: 'Tobogán',
    grupo: 'escuela',
    variantes: 2,
    radio: 1.6,
    armar: variante => {
      const c = alternar(['#c9655a', '#6f9fc9'], variante);
      return [
        ...aLosLados(lado => [
          pieza(cilindro(0.06, 0.06, 2.3, 8), '#d9b65a', lado * 0.4, 1.1, -1.1, [0.1, 0, 0]),
          pieza(cilindro(0.06, 0.06, 1.8, 8), '#d9b65a', lado * 0.4, 0.85, -0.4)
        ]),
        ...[0.4, 0.8, 1.2, 1.55].map((y, i) =>
          pieza(redondeada(0.8, 0.08, 0.12, 0.03), '#d9b65a', 0, y, -1.18 + i * 0.04)
        ),
        bloque(0.9, 0.1, 0.8, c, 0, 1.68, -0.7, 0.03),
        pieza(redondeada(0.84, 0.1, 2.6, 0.03), c, 0, 0.95, 0.8, [0.6, 0, 0]),
        ...aLosLados(lado =>
          pieza(redondeada(0.08, 0.24, 2.7, 0.03), BLANCO, lado * 0.44, 1.02, 0.82, [0.6, 0, 0])
        ),
        bloque(0.84, 0.1, 0.6, c, 0, 0.16, 2, 0.03)
      ];
    }
  },
  hamaca: {
    nombre: 'Hamacas',
    grupo: 'escuela',
    variantes: 1,
    radio: 1.7,
    armar: () => [
      pieza(cilindro(0.07, 0.07, 3.2, 8), '#b06a9c', 0, 2.3, 0, [0, 0, Math.PI / 2]),
      ...aLosLados(lado =>
        aLosLados(q =>
          pieza(cilindro(0.07, 0.07, 2.45, 8), '#b06a9c', lado * 1.55, 1.15, q * 0.42, [q * -0.36, 0, 0])
        )
      ),
      ...aLosLados(lado => [
        bloque(0.6, 0.08, 0.26, '#d9b65a', lado * 0.7, 0.6, lado * 0.18, 0.02),
        ...aLosLados(q =>
          pieza(cilindro(0.02, 0.02, 1.7, 5), METAL, lado * 0.7 + q * 0.26, 1.46, lado * 0.09, [
            lado * -0.1,
            0,
            0
          ])
        )
      ])
    ]
  },
  campana: {
    nombre: 'Campana',
    grupo: 'escuela',
    variantes: 1,
    radio: 0.8,
    armar: () => [
      ...aLosLados(lado => bloque(0.18, 2.1, 0.3, MADERA, lado * 0.62, 0, 0, 0.04)),
      bloque(1.6, 0.2, 0.36, MADERA, 0, 2.05, 0, 0.05),
      pieza(
        new THREE.LatheGeometry(
          [
            [0, 0.7],
            [0.16, 0.68],
            [0.26, 0.5],
            [0.3, 0.2],
            [0.42, 0],
            [0.38, 0]
          ].map(([x, y]) => new THREE.Vector2(x, y)),
          20
        ),
        '#d9b65a',
        0,
        1.25,
        0
      ),
      pieza(esfera(0.1, 10, 7), '#a9782f', 0, 1.24, 0)
    ]
  },
  globoterraqueo: {
    nombre: 'Globo terráqueo',
    grupo: 'escuela',
    variantes: 1,
    radio: 0.8,
    armar: () => [
      pieza(cilindro(0.4, 0.46, 0.14, 20), MADERA, 0, 0.07, 0),
      pieza(cilindro(0.06, 0.06, 0.3, 8), '#d9b65a', 0, 0.28, 0),
      pieza(aro(0.7, 0.05, Math.PI * 1.1, 24, 8), '#d9b65a', 0, 1.1, 0, [0, 0, -1.4]),
      pieza(esfera(0.6, 22, 16), '#6aa9cf', 0, 1.1, 0),
      ...[
        [0.4, 0.3, 0.32, 0.28],
        [-0.35, 0.1, 0.42, 0.3],
        [0.05, -0.35, 0.48, 0.24],
        [-0.2, 0.45, -0.25, 0.3],
        [0.3, -0.1, -0.45, 0.28]
      ].map(([x, y, z, r]) => pieza(esfera(r, 10, 7), '#7fae5a', x * 0.92, 1.1 + y * 0.92, z * 0.92))
    ]
  }
};
