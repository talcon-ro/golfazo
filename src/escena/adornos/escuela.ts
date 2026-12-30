/* Escuela y plaza */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { aLosLados, caja, cilindro, cono } from '../comun/piezas';
import {
  alternar,
  aro,
  BLANCO,
  bloque,
  enFila,
  esfera,
  MADERA,
  METAL,
  NEGRO,
  pieza,
  redondeada,
  techo,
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
    armar: v => {
      const c = alternar(['#ffb45c', '#ff9cc8'], v);
      return [
        bloque(10, 3.4, 4, c, 0, 0, 0, 0.08),
        bloque(10.2, 0.3, 4.2, BLANCO, 0, 0, 0, 0.05),
        bloque(10.4, 0.4, 4.4, '#d1563f', 0, 3.35, 0, 0.06),
        bloque(2.8, 4.8, 4.5, c, 0, 0, 0.1, 0.08),
        techo(3.6, 1.4, 5, '#d1563f', 0, 4.7, 0.1),
        pieza(cilindro(0.55, 0.55, 0.12, 26), BLANCO, 0, 4, 2.38, [Math.PI / 2, 0, 0]),
        bloque(0.07, 0.36, 0.06, NEGRO, 0, 4, 2.46, 0.01),
        bloque(0.26, 0.07, 0.06, NEGRO, 0.1, 3.97, 2.46, 0.01),
        bloque(1.8, 2.2, 0.2, BLANCO, 0, 0, 2.32, 0.04),
        ...aLosLados(s => bloque(0.78, 2, 0.2, '#4fa8f0', s * 0.42, 0, 2.38, 0.03)),
        ...[-4, -2.4, 2.4, 4].flatMap(x => ventana(x, 1.9, 2, 1, 1.3, BLANCO)),
        pieza(cilindro(0.05, 0.05, 2.4, 8), METAL, 0, 7.2, 0.1),
        bloque(1.1, 0.6, 0.06, '#5fc95a', 0.6, 7.7, 0.1, 0.02),
        pieza(esfera(0.1, 8, 6), '#ffd21f', 0, 8.45, 0.1)
      ];
    }
  },
  locker: {
    nombre: 'Armarios',
    grupo: 'escuela',
    variantes: 3,
    radio: 1.3,
    armar: v => {
      const c = alternar(['#4fa8f0', '#ff7fb6', '#5fc95a'], v);
      return [
        bloque(2.4, 2.1, 0.7, c, 0, 0, 0, 0.04),
        ...enFila(4, 0.58, (x, i) => [
          bloque(
            0.5,
            1.84,
            0.08,
            i % 2 ? c : new THREE.Color(c).lerp(new THREE.Color('#fff'), 0.22),
            x,
            0.12,
            0.34,
            0.03
          ),
          ...[1.55, 1.65, 1.75].map(y => pieza(caja(0.28, 0.035, 0.03), NEGRO, x, y, 0.39)),
          bloque(0.07, 0.2, 0.07, '#ffd21f', x + 0.16, 0.9, 0.38, 0.02)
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
      bloque(3.1, 1.7, 0.12, '#2f8f5b', 0, 1.05, 0.05, 0.03),
      ...aLosLados(s => bloque(0.16, 2.9, 0.16, MADERA, s * 1.4, 0, -0.08, 0.03)),
      bloque(2, 0.1, 0.24, MADERA, 0, 0.86, 0.14, 0.03),
      bloque(0.24, 0.07, 0.07, BLANCO, 0.4, 0.96, 0.2, 0.02),
      pieza(aro(0.26, 0.025, TAU, 20, 5), BLANCO, -0.9, 1.95, 0.12),
      pieza(cilindro(0.02, 0.02, 0.7, 5), BLANCO, 0.1, 2.05, 0.12),
      pieza(cono(0.14, 0.3, 3), BLANCO, 0.24, 2.3, 0.12, [0, 0, -Math.PI / 2], [1, 1, 0.1]),
      ...enFila(5, 0.22, x => pieza(caja(0.12, 0.035, 0.02), BLANCO, x - 0.4, 1.62, 0.12)),
      ...[1.95, 1.6].map(y => pieza(caja(0.6, 0.035, 0.02), '#ffd21f', 1, y, 0.12))
    ]
  },
  pupitre: {
    nombre: 'Pupitre',
    grupo: 'escuela',
    variantes: 2,
    radio: 0.8,
    armar: v => [
      bloque(1.2, 0.12, 0.8, '#ffb45c', 0, 0.72, 0, 0.04),
      bloque(1.1, 0.2, 0.7, METAL, 0, 0.54, 0, 0.03),
      ...aLosLados(s => [
        pieza(cilindro(0.04, 0.04, 0.6, 6), METAL, s * 0.5, 0.3, 0.3),
        pieza(cilindro(0.04, 0.04, 0.6, 6), METAL, s * 0.5, 0.3, -0.3)
      ]),
      bloque(0.4, 0.06, 0.3, alternar(['#ff5b6e', '#4fa8f0'], v), -0.2, 0.84, 0.05, 0.02),
      pieza(esfera(0.1, 10, 7), '#ff4a4a', 0.36, 0.92, -0.15)
    ]
  },
  colectivo: {
    nombre: 'Colectivo escolar',
    grupo: 'escuela',
    variantes: 1,
    radio: 2.4,
    armar: () => [
      bloque(4.4, 1.35, 1.6, '#ffb21f', -0.2, 0.34, 0, 0.16),
      bloque(0.8, 0.85, 1.5, '#ffb21f', 2.1, 0.34, 0, 0.14),
      bloque(4.2, 0.1, 1.62, NEGRO, -0.2, 0.78, 0, 0.02),
      ...aLosLados(s => enFila(5, 0.74, x => bloque(0.56, 0.5, 0.06, VIDRIO, x - 0.3, 1.02, s * 0.8, 0.03))),
      bloque(0.06, 0.55, 1.3, VIDRIO, 2.02, 1, 0, 0.03),
      ...aLosLados(s =>
        [-1.6, 1.5].flatMap(x => [
          pieza(cilindro(0.36, 0.36, 0.24, 18), NEGRO, x, 0.36, s * 0.72, [Math.PI / 2, 0, 0]),
          pieza(cilindro(0.17, 0.17, 0.26, 12), '#e6e3f2', x, 0.36, s * 0.72, [Math.PI / 2, 0, 0])
        ])
      ),
      ...aLosLados(s => [
        pieza(esfera(0.13, 10, 7), '#fff2a0', 2.48, 0.82, s * 0.5),
        pieza(esfera(0.1, 10, 7), '#ff4a4a', 1.7, 1.78, s * 0.55)
      ]),
      bloque(0.14, 0.2, 1.6, NEGRO, 2.5, 0.34, 0, 0.04)
    ]
  },
  tobogan: {
    nombre: 'Tobogán',
    grupo: 'escuela',
    variantes: 2,
    radio: 1.6,
    armar: v => {
      const c = alternar(['#ff5b6e', '#4fa8f0'], v);
      return [
        ...aLosLados(s => [
          pieza(cilindro(0.06, 0.06, 2.3, 8), '#ffd21f', s * 0.4, 1.1, -1.1, [0.1, 0, 0]),
          pieza(cilindro(0.06, 0.06, 1.8, 8), '#ffd21f', s * 0.4, 0.85, -0.4)
        ]),
        ...[0.4, 0.8, 1.2, 1.55].map((y, i) =>
          pieza(redondeada(0.8, 0.08, 0.12, 0.03), '#ffd21f', 0, y, -1.18 + i * 0.04)
        ),
        bloque(0.9, 0.1, 0.8, c, 0, 1.68, -0.7, 0.03),
        pieza(redondeada(0.84, 0.1, 2.6, 0.03), c, 0, 0.95, 0.8, [0.6, 0, 0]),
        ...aLosLados(s =>
          pieza(redondeada(0.08, 0.24, 2.7, 0.03), BLANCO, s * 0.44, 1.02, 0.82, [0.6, 0, 0])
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
      pieza(cilindro(0.07, 0.07, 3.2, 8), '#ff5b6e', 0, 2.3, 0, [0, 0, Math.PI / 2]),
      ...aLosLados(s =>
        aLosLados(q =>
          pieza(cilindro(0.07, 0.07, 2.45, 8), '#ff5b6e', s * 1.55, 1.15, q * 0.42, [q * -0.36, 0, 0])
        )
      ),
      ...aLosLados(s => [
        bloque(0.6, 0.08, 0.26, '#ffd21f', s * 0.7, 0.6, s * 0.18, 0.02),
        ...aLosLados(q =>
          pieza(cilindro(0.02, 0.02, 1.7, 5), METAL, s * 0.7 + q * 0.26, 1.46, s * 0.09, [s * -0.1, 0, 0])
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
      ...aLosLados(s => bloque(0.18, 2.1, 0.3, MADERA, s * 0.62, 0, 0, 0.04)),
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
        '#ffd21f',
        0,
        1.25,
        0
      ),
      pieza(esfera(0.1, 10, 7), '#c98a14', 0, 1.24, 0)
    ]
  },
  globoterraqueo: {
    nombre: 'Globo terráqueo',
    grupo: 'escuela',
    variantes: 1,
    radio: 0.8,
    armar: () => [
      pieza(cilindro(0.4, 0.46, 0.14, 20), MADERA, 0, 0.07, 0),
      pieza(cilindro(0.06, 0.06, 0.3, 8), '#ffd21f', 0, 0.28, 0),
      pieza(aro(0.7, 0.05, Math.PI * 1.1, 24, 8), '#ffd21f', 0, 1.1, 0, [0, 0, -1.4]),
      pieza(esfera(0.6, 22, 16), '#4fb8f5', 0, 1.1, 0),
      ...[
        [0.4, 0.3, 0.32, 0.28],
        [-0.35, 0.1, 0.42, 0.3],
        [0.05, -0.35, 0.48, 0.24],
        [-0.2, 0.45, -0.25, 0.3],
        [0.3, -0.1, -0.45, 0.28]
      ].map(([x, y, z, r]) => pieza(esfera(r, 10, 7), '#6fd05a', x * 0.92, 1.1 + y * 0.92, z * 0.92))
    ]
  }
};
