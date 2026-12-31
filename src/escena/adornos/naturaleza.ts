/* Naturaleza: plantas, piedras, nube y sol */
import * as THREE from 'three';
import { cilindro, cono, enRonda } from '../comun/piezas';
import { alternar, BLANCO, bloque, esfera, follaje, pieza, rayita } from './piezas';
import type { Adorno } from './tipos';

/** Los bollos de la copa de un árbol: muchos y desparejos, para que el borde quede ondulado */
const COPA: [number, number, number, number][] = [
  [0, 2.25, 0, 0.82],
  [0.72, 2.05, 0.1, 0.5],
  [-0.7, 2.1, -0.05, 0.52],
  [0.42, 2.72, 0, 0.5],
  [-0.4, 2.78, 0.05, 0.48],
  [0.05, 2.98, -0.1, 0.42],
  [0.1, 2.2, 0.62, 0.46],
  [-0.45, 1.8, 0.36, 0.4],
  [0.5, 1.75, 0.38, 0.38],
  [0, 2.1, -0.62, 0.5],
  [0.95, 2.4, -0.1, 0.34],
  [-0.95, 2.45, 0, 0.34]
];

/** Un piso de ramas de pino: un cono con el borde en puntas */
export const ramas = (radio: number, alto: number): THREE.BufferGeometry => {
  const forma = new THREE.ConeGeometry(radio, alto, 18).translate(0, alto / 2, 0);
  const puntos = forma.attributes.position;
  for (let i = 0; i < puntos.count; i++) {
    const [x, y, z] = [puntos.getX(i), puntos.getY(i), puntos.getZ(i)];
    if (y < 0.01 && Math.hypot(x, z) > 0.01) {
      const punta = Math.round((Math.atan2(x, z) / Math.PI) * 9) % 2 === 0;
      puntos.setXYZ(i, x * (punta ? 1.1 : 0.74), punta ? -0.14 : 0.1, z * (punta ? 1.1 : 0.74));
    }
  }

  forma.computeVertexNormals();
  return forma;
};

export const NATURALEZA: Record<string, Adorno> = {
  arbol: {
    nombre: 'Árbol',
    grupo: 'naturaleza',
    variantes: 4,
    radio: 1.3,
    armar: variante => [
      pieza(cilindro(0.15, 0.27, 1.5, 8), '#7d5338', 0, 0.75, 0),
      pieza(cilindro(0.07, 0.11, 0.7, 6), '#7d5338', 0.3, 1.45, 0, [0, 0, -0.7]),
      pieza(cilindro(0.07, 0.11, 0.7, 6), '#7d5338', -0.28, 1.5, 0.05, [0, 0, 0.65]),
      rayita(0.4, 0.05, 0.6, 0.23, [0, 0, 1.5]),
      rayita(0.26, -0.08, 0.95, 0.19, [0, 0, 1.6]),
      ...follaje(COPA, alternar(['#6b9140', '#8fb53c', '#4a8547', '#9b9440'], variante))
    ]
  },
  pino: {
    nombre: 'Pino',
    grupo: 'naturaleza',
    variantes: 2,
    radio: 1.1,
    armar: variante => {
      const c = alternar(['#2f7a50', '#3a6f78'], variante);
      return [
        pieza(cilindro(0.13, 0.18, 0.6, 7), '#7d5338', 0, 0.3, 0),
        // las puntas de las ramas salen en estrella, y cada piso va un poco girado
        ...[0, 1, 2, 3].map(i =>
          pieza(ramas(1.02 - i * 0.2, 1.15 - i * 0.08), c, 0, 0.5 + i * 0.6, 0, [0, i * 0.35, 0])
        )
      ];
    }
  },
  arbusto: {
    nombre: 'Arbusto',
    grupo: 'naturaleza',
    variantes: 3,
    radio: 0.9,
    armar: variante =>
      follaje(
        [
          [0, 0.38, 0, 0.46],
          [0.48, 0.28, 0.06, 0.36],
          [-0.46, 0.28, 0, 0.38],
          [0.14, 0.32, 0.34, 0.32],
          [-0.2, 0.6, 0.02, 0.26],
          [0.28, 0.62, 0, 0.24]
        ],
        alternar(['#86b535', '#3f8a5a', '#a5a043'], variante)
      )
  },
  ligustro: {
    nombre: 'Cerco verde',
    grupo: 'naturaleza',
    variantes: 1,
    radio: 1.3,
    armar: () => [
      bloque(2.56, 0.74, 0.62, '#4f9444', 0, 0, 0, 0.1),
      ...follaje(
        [-1.02, -0.52, 0, 0.5, 1.02].map((x, i) => [x, 0.66 + (i % 2) * 0.04, 0, 0.3]),
        '#4f9444'
      )
    ]
  },
  flores: {
    nombre: 'Flores',
    grupo: 'naturaleza',
    variantes: 3,
    radio: 0.6,
    armar: variante =>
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
            ['#cf5a52', '#e3c25a'],
            ['#9a7cc4', '#ffffff'],
            ['#d98ab0', '#6f9fc9']
          ][variante % 3],
          i
        );
        return [
          pieza(cilindro(0.025, 0.025, h, 5), '#4f9444', x, h / 2, z),
          ...enRonda(5, a =>
            pieza(esfera(0.075, 7, 5), c, x + Math.cos(a) * 0.085, h + 0.02, z + Math.sin(a) * 0.085)
          ),
          pieza(esfera(0.06, 7, 5), c === '#e3c25a' ? '#d9824a' : '#e3c25a', x, h + 0.05, z)
        ];
      })
  },
  roca: {
    nombre: 'Rocas',
    grupo: 'naturaleza',
    variantes: 2,
    radio: 0.8,
    armar: variante => {
      const c = alternar(['#c3bab4', '#c79a74'], variante);
      return [
        pieza(new THREE.IcosahedronGeometry(0.52, 1), c, 0, 0.26, 0, [0.3, 0.5, 0], [1.2, 0.8, 1]),
        pieza(new THREE.IcosahedronGeometry(0.32, 1), c, 0.62, 0.16, 0.15, [0.8, 0.2, 0.4], [1.2, 0.8, 1]),
        pieza(new THREE.IcosahedronGeometry(0.24, 1), c, -0.5, 0.12, 0.35, [0.1, 1, 0.3], [1.3, 0.8, 1]),
        rayita(0.3, 0.1, 0.42, 0.45, [0.4, 0, -0.5]),
        rayita(0.18, -0.1, 0.34, 0.5, [0.4, 0, -0.4])
      ];
    }
  },
  nube: {
    nombre: 'Nube',
    grupo: 'naturaleza',
    variantes: 2,
    radio: 3,
    anima: 'flota',
    armar: variante => {
      const c = alternar([BLANCO, '#e4dcf0'], variante);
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
      pieza(esfera(1.3, 22, 14), '#e3c25a'),
      ...enRonda(10, a =>
        pieza(cono(0.32, 0.8, 4), '#e0a03f', Math.cos(a) * 1.85, Math.sin(a) * 1.85, 0, [
          0,
          0,
          a - Math.PI / 2
        ])
      )
    ]
  }
};
