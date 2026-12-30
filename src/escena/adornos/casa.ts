/* Adentro de casa: muebles */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { aLosLados, caja, cilindro, cono, enRonda, type Trio } from '../comun/piezas';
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
  rosca,
  techo,
  ventana
} from './piezas';
import type { Adorno } from './tipos';

export const CASA: Record<string, Adorno> = {
  sofa: {
    nombre: 'Sofá',
    grupo: 'casa',
    variantes: 4,
    radio: 1.9,
    armar: v => {
      const [c, k] = alternar(
        [
          ['#ff8a3d', '#ffb169'],
          ['#4fa8f0', '#86c8ff'],
          ['#8a5be0', '#b28cf2'],
          ['#ff6fae', '#ffa3cd']
        ],
        v
      );
      return [
        bloque(3.4, 0.42, 1.3, c, 0, 0.08, 0, 0.1),
        bloque(3.4, 1.05, 0.42, c, 0, 0.1, -0.5, 0.16),
        ...aLosLados(s => bloque(0.46, 0.78, 1.36, c, s * 1.56, 0.08, 0.02, 0.18)),
        ...aLosLados(s => [
          bloque(1.28, 0.24, 0.92, k, s * 0.66, 0.46, 0.12, 0.1),
          bloque(1.24, 0.56, 0.24, k, s * 0.66, 0.58, -0.26, 0.1)
        ]),
        ...aLosLados(s =>
          aLosLados(q => pieza(cilindro(0.07, 0.05, 0.12, 8), MADERA, s * 1.5, 0.06, q * 0.5))
        )
      ];
    }
  },
  tele: {
    nombre: 'Televisor',
    grupo: 'casa',
    variantes: 2,
    radio: 1,
    armar: v => [
      bloque(1.7, 0.3, 0.9, MADERA, 0, 0.28, 0, 0.05),
      ...aLosLados(s =>
        aLosLados(q => pieza(cilindro(0.06, 0.04, 0.32, 8), '#7a4526', s * 0.7, 0.15, q * 0.32))
      ),
      bloque(1.5, 1.15, 0.8, alternar(['#b48ae8', '#ff9a4d'], v), 0, 0.58, 0, 0.12),
      bloque(1.02, 0.86, 0.1, NEGRO, -0.16, 0.72, 0.38, 0.08),
      bloque(0.92, 0.76, 0.1, '#8fe8ff', -0.16, 0.77, 0.4, 0.1),
      pieza(cilindro(0.09, 0.09, 0.08, 12), '#ffd21f', 0.56, 1.42, 0.4, [Math.PI / 2, 0, 0]),
      pieza(cilindro(0.09, 0.09, 0.08, 12), '#ffd21f', 0.56, 1.16, 0.4, [Math.PI / 2, 0, 0]),
      ...[0.9, 0.98, 1.06].map(y => pieza(caja(0.2, 0.03, 0.04), NEGRO, 0.56, y - 0.06, 0.41)),
      pieza(esfera(0.14, 12, 6), NEGRO, 0, 1.74, 0, undefined, [1, 0.6, 1]),
      ...aLosLados(s => [
        pieza(cilindro(0.018, 0.018, 0.9, 6), METAL, s * 0.28, 2.1, 0, [0, 0, s * -0.6]),
        pieza(esfera(0.05, 8, 6), '#ff4a4a', s * 0.53, 2.47, 0)
      ])
    ]
  },
  lampara: {
    nombre: 'Lámpara',
    grupo: 'casa',
    variantes: 3,
    radio: 0.6,
    armar: v => [
      pieza(cilindro(0.32, 0.36, 0.1, 18), MADERA, 0, 0.05, 0),
      pieza(cilindro(0.045, 0.045, 1.9, 8), '#ffd21f', 0, 1, 0),
      pieza(
        new THREE.CylinderGeometry(0.3, 0.55, 0.62, 20, 1),
        alternar(['#ff86bd', '#7fdcc0', '#ffe08a'], v),
        0,
        2.1,
        0
      ),
      pieza(aro(0.55, 0.03, TAU, 22, 6), BLANCO, 0, 1.8, 0, [Math.PI / 2, 0, 0]),
      pieza(aro(0.3, 0.025, TAU, 18, 6), BLANCO, 0, 2.41, 0, [Math.PI / 2, 0, 0])
    ]
  },
  mesita: {
    nombre: 'Mesa ratona',
    grupo: 'casa',
    variantes: 2,
    radio: 1,
    armar: v => {
      const c = alternar([MADERA, '#8a5be0'], v);
      return [
        bloque(1.8, 0.16, 1, c, 0, 0.44, 0, 0.06),
        ...aLosLados(s => aLosLados(q => bloque(0.14, 0.44, 0.14, c, s * 0.74, 0, q * 0.36, 0.03))),
        bloque(1.5, 0.1, 0.7, c, 0, 0.16, 0, 0.04),
        pieza(cilindro(0.1, 0.08, 0.2, 12), BLANCO, 0.5, 0.7, 0.1),
        ...rosca(0.13, 0.06, '#ff86bd').map(p => ({
          ...p,
          forma: p.forma.clone().rotateX(-Math.PI / 2),
          lugar: [p.lugar![0] - 0.3, 0.66 + p.lugar![2], -p.lugar![1] - 0.05] as Trio
        })),
        bloque(0.44, 0.07, 0.32, '#4fa8f0', -0.35, 0.6, 0.3, 0.02)
      ];
    }
  },
  biblioteca: {
    nombre: 'Biblioteca',
    grupo: 'casa',
    variantes: 1,
    radio: 1,
    armar: () => [
      bloque(1.9, 2.5, 0.5, '#8f5630', 0, 0, 0, 0.05),
      ...[0.22, 0.96, 1.7].flatMap((y, k) => [
        pieza(caja(1.66, 0.6, 0.3), '#5b3520', 0, y + 0.3, 0.13),
        ...enFila(7, 0.22, (x, i) =>
          i === (k * 3 + 2) % 7
            ? []
            : bloque(
                0.17,
                0.4 + ((i * 7 + k * 3) % 4) * 0.05,
                0.26,
                alternar(['#ff5b6e', '#4fa8f0', '#ffd21f', '#5fc95a', '#a47bea', '#ffffff'], i * 2 + k),
                x,
                y + 0.02,
                0.18,
                0.02
              )
        )
      ])
    ]
  },
  pared: {
    nombre: 'Pared con ventana',
    grupo: 'casa',
    variantes: 3,
    radio: 2.6,
    armar: v => {
      const c = alternar(['#ff9cc8', '#a9d8ff', '#c9b0f5'], v);
      return [
        bloque(5, 3.4, 0.34, c, 0, 0, 0, 0.04),
        bloque(5.1, 0.34, 0.46, BLANCO, 0, 0, 0.02, 0.04),
        bloque(5.1, 0.2, 0.46, BLANCO, 0, 3.3, 0.02, 0.04),
        ...ventana(-1.2, 1.95, 0.2, 1.4, 1.3),
        bloque(1.15, 0.95, 0.1, '#ffd21f', 1.35, 1.55, 0.2, 0.04),
        bloque(0.95, 0.75, 0.1, '#8fe0ff', 1.35, 1.65, 0.23, 0.02),
        pieza(cilindro(0.02, 0.02, 0.5, 6), BLANCO, 1.35, 1.98, 0.3),
        pieza(cono(0.15, 0.3, 3), '#ff4a4a', 1.49, 2.13, 0.3, [0, 0, -Math.PI / 2]),
        bloque(0.95, 0.22, 0.06, '#5fc95a', 1.35, 1.65, 0.27, 0.02)
      ];
    }
  },
  relojpie: {
    nombre: 'Reloj de pie',
    grupo: 'casa',
    variantes: 1,
    radio: 0.6,
    armar: () => [
      bloque(0.95, 0.3, 0.6, MADERA, 0, 0, 0, 0.04),
      bloque(0.7, 1.7, 0.46, MADERA, 0, 0.3, 0, 0.04),
      bloque(0.95, 0.85, 0.56, MADERA, 0, 1.9, 0, 0.05),
      pieza(cilindro(0.34, 0.34, 0.06, 24), BLANCO, 0, 2.33, 0.29, [Math.PI / 2, 0, 0]),
      bloque(0.05, 0.24, 0.04, NEGRO, 0, 2.33, 0.33, 0.01),
      bloque(0.17, 0.05, 0.04, NEGRO, 0.07, 2.31, 0.33, 0.01),
      techo(1.1, 0.45, 0.6, MADERA, 0, 2.75, 0),
      bloque(0.4, 1.25, 0.06, '#5b3520', 0, 0.5, 0.22, 0.02),
      pieza(cilindro(0.12, 0.12, 0.04, 14), '#ffd21f', 0.04, 0.8, 0.27, [Math.PI / 2, 0, 0]),
      pieza(caja(0.03, 0.8, 0.02), '#ffd21f', 0.02, 1.2, 0.27)
    ]
  },
  planta: {
    nombre: 'Planta en maceta',
    grupo: 'casa',
    variantes: 3,
    radio: 0.5,
    armar: v => [
      pieza(cilindro(0.34, 0.24, 0.5, 16), alternar(['#ff8a3d', '#8a5be0', '#4fa8f0'], v), 0, 0.25, 0),
      pieza(aro(0.33, 0.06, TAU, 18), alternar(['#ffb169', '#b28cf2', '#86c8ff'], v), 0, 0.5, 0, [
        Math.PI / 2,
        0,
        0
      ]),
      ...enRonda(7, (a, i) =>
        pieza(
          esfera(1, 8, 6),
          i % 2 ? '#4db04a' : '#7ccf4a',
          Math.cos(a) * 0.24,
          0.95 + (i % 3) * 0.12,
          Math.sin(a) * 0.24,
          [Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7],
          [0.12, 0.46, 0.06]
        )
      )
    ]
  }
};
