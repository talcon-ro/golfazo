/* Colina Sakura: lo que hay en un barrio de anime. Cerezos, arcos, faroles, puestos de feria, un tren y una máquina
   expendedora. Son diseños propios, con dos tonos de cada color para que se vean pintados */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { aLosLados, caja, cilindro, cono, enRonda, trio, type Pieza } from '../comun/piezas';
import { bollo, farolito, pezDeTela, TINTA } from './animePiezas';
import {
  alternar,
  aro,
  BLANCO,
  bloque,
  enFila,
  esfera,
  MADERA,
  METAL,
  ovalo,
  pieza,
  pintura,
  redondeada
} from './piezas';
import type { Adorno } from './tipos';

const BERMELLON = '#c8604f';
const PIEDRA = '#a5a6b0';
const PIEDRA_OSCURA = '#85869a';
const TRONCO = '#6b4a4e';
const PAPEL = '#f6e7c8';
const VIDRIO = '#a9d3e4';

/** Los tonos de cada cerezo: la copa de arriba, a la luz, y la de abajo */
const FLORES = [
  ['#f3bccb', '#dd93aa'],
  ['#f8dde3', '#e6b3c2'],
  ['#e597ae', '#c7728d']
];

export const ANIME: Record<string, Adorno> = {
  cerezo: {
    nombre: 'Cerezo',
    grupo: 'anime',
    variantes: 3,
    radio: 1.6,
    armar: variante => {
      const flores = alternar(FLORES, variante);
      return [
        pieza(cilindro(0.17, 0.32, 1.5, 9), TRONCO, 0.05, 0.72, 0, [0, 0, -0.09]),
        pieza(cilindro(0.09, 0.15, 1.2, 8), TRONCO, -0.4, 1.8, 0.05, [0.05, 0, 0.7]),
        pieza(cilindro(0.09, 0.15, 1.3, 8), TRONCO, 0.52, 1.85, -0.05, [-0.1, 0, -0.62]),
        ...bollo(0.05, 3.05, 0, 1.02, flores),
        ...bollo(-1, 2.5, 0.15, 0.72, flores),
        ...bollo(1.08, 2.6, -0.1, 0.76, flores),
        ...bollo(0.3, 2.45, 0.78, 0.66, flores),
        ...bollo(-0.2, 2.6, -0.82, 0.7, flores)
      ];
    }
  },
  torii: {
    nombre: 'Arco torii',
    grupo: 'anime',
    variantes: 2,
    radio: 2.2,
    armar: variante => {
      const rojo = alternar([BERMELLON, PIEDRA], variante);
      return [
        ...aLosLados(lado => [
          pieza(cilindro(0.15, 0.19, 3.1, 12), rojo, lado * 1.45, 1.55, 0, [0, 0, lado * 0.04]),
          pieza(cilindro(0.25, 0.27, 0.34, 12), TINTA, lado * 1.51, 0.17, 0)
        ]),
        bloque(3.5, 0.2, 0.2, rojo, 0, 2.3, 0, 0.03),
        bloque(4, 0.2, 0.32, rojo, 0, 2.95, 0, 0.03),
        bloque(4.3, 0.16, 0.42, TINTA, 0, 3.14, 0, 0.03),
        ...aLosLados(lado => bloque(0.5, 0.14, 0.42, TINTA, lado * 2.24, 3.2, 0, 0.03, [0, 0, lado * 0.3])),
        bloque(0.42, 0.5, 0.12, PAPEL, 0, 2.48, 0.06, 0.03)
      ];
    }
  },
  linterna: {
    nombre: 'Linterna de piedra',
    grupo: 'anime',
    variantes: 1,
    radio: 0.6,
    armar: () => [
      bloque(0.86, 0.18, 0.86, PIEDRA_OSCURA),
      pieza(cilindro(0.15, 0.2, 0.85, 8), PIEDRA, 0, 0.6, 0),
      pieza(cilindro(0.42, 0.26, 0.16, 6), PIEDRA_OSCURA, 0, 1.08, 0),
      pieza(cilindro(0.27, 0.27, 0.38, 6), '#ffe2a0', 0, 1.34, 0),
      ...enRonda(6, a => pieza(caja(0.07, 0.4, 0.07), PIEDRA, Math.cos(a) * 0.29, 1.34, Math.sin(a) * 0.29)),
      pieza(cono(0.62, 0.34, 6), PIEDRA, 0, 1.7, 0),
      pieza(esfera(0.1, 10, 8), PIEDRA_OSCURA, 0, 1.92, 0)
    ]
  },
  farolitos: {
    nombre: 'Farolitos de papel',
    grupo: 'anime',
    variantes: 2,
    radio: 0.6,
    armar: variante => {
      const [uno, otro] = alternar(
        [
          [BERMELLON, PAPEL],
          ['#6f8fbd', '#f0c4cf']
        ],
        variante
      );
      return [
        pieza(cilindro(0.05, 0.06, 2.6, 8), MADERA, 0, 1.3, 0),
        bloque(1.5, 0.07, 0.07, MADERA, 0, 2.5, 0, 0.02),
        ...farolito(-0.55, 2.08, 0, uno),
        ...farolito(0.55, 2.08, 0, otro)
      ];
    }
  },
  expendedora: {
    nombre: 'Máquina expendedora',
    grupo: 'anime',
    variantes: 3,
    radio: 0.8,
    armar: variante => {
      const color = alternar([BERMELLON, '#6f8fbd', '#f1ece2'], variante);
      const latas = ['#c8604f', '#6a9f7c', '#6f8fbd', '#dfb45e', '#b98ac0'];
      return [
        bloque(1.2, 1.95, 0.8, color, 0, 0.05, 0, 0.05),
        bloque(1.1, 0.08, 0.7, TINTA, 0, 0, 0, 0.02),
        bloque(1.02, 0.98, 0.04, VIDRIO, 0, 0.86, 0.4, 0.02),
        ...[0, 1, 2].flatMap(fila =>
          enFila(5, 0.18, (x, i) => [
            pieza(
              cilindro(0.055, 0.055, 0.17, 8),
              alternar(latas, i + fila * 2 + variante),
              x,
              1.02 + fila * 0.31,
              0.43
            )
          ])
        ),
        ...[0, 1, 2].map(fila => bloque(0.98, 0.03, 0.07, BLANCO, 0, 0.9 + fila * 0.31, 0.42, 0.01)),
        bloque(0.62, 0.2, 0.05, TINTA, -0.12, 0.3, 0.4, 0.02),
        bloque(0.16, 0.3, 0.05, BLANCO, 0.4, 0.42, 0.4, 0.02),
        bloque(1.02, 0.12, 0.04, BLANCO, 0, 1.86, 0.4, 0.02)
      ];
    }
  },
  poste: {
    nombre: 'Poste de luz',
    grupo: 'anime',
    variantes: 1,
    radio: 0.5,
    armar: () => [
      pieza(cilindro(0.09, 0.14, 5, 9), '#9c9aa4', 0, 2.5, 0),
      ...[4.55, 4.1].map(y => bloque(1.7, 0.09, 0.09, '#7d7a88', 0, y, 0, 0.02)),
      ...enFila(4, 0.48, x => pieza(cilindro(0.05, 0.05, 0.13, 8), BLANCO, x, 4.7, 0)),
      pieza(cilindro(0.21, 0.21, 0.6, 12), '#b9b8c2', 0.3, 3.5, 0),
      bloque(0.34, 0.5, 0.05, '#6f8fbd', 0, 1.5, 0.13, 0.02),
      // el farol y dos tirantes
      pieza(cilindro(0.03, 0.03, 0.8, 6), '#7d7a88', -0.36, 3.25, 0, [0, 0, 1.2]),
      pieza(cono(0.2, 0.16, 12), '#7d7a88', -0.74, 3.36, 0),
      pieza(esfera(0.1, 10, 7), '#ffe9b0', -0.74, 3.27, 0)
    ]
  },
  pasoanivel: {
    nombre: 'Señal de tren',
    grupo: 'anime',
    variantes: 1,
    radio: 0.6,
    armar: () => [
      ...[0, 1, 2, 3, 4, 5].map(i =>
        pieza(cilindro(0.075, 0.075, 0.42, 10), i % 2 ? TINTA : '#e8bf55', 0, 0.21 + i * 0.42, 0)
      ),
      ...aLosLados(lado =>
        bloque(1.15, 0.17, 0.05, '#e8bf55', 0, 2.72, 0.02 * lado, 0.02, [0, 0, lado * 0.6])
      ),
      bloque(0.9, 0.12, 0.08, TINTA, 0, 1.92, 0, 0.02),
      ...aLosLados(lado => [
        pieza(cilindro(0.19, 0.19, 0.08, 16), TINTA, lado * 0.33, 1.98, 0.04, [Math.PI / 2, 0, 0]),
        pieza(esfera(0.12, 12, 8), '#d9574c', lado * 0.33, 1.98, 0.08, undefined, [1, 1, 0.5])
      ]),
      bloque(0.4, 0.55, 0.34, '#b9b8c2', 0, 0, -0.32, 0.03)
    ]
  },
  puesto: {
    nombre: 'Puesto de feria',
    grupo: 'anime',
    variantes: 3,
    radio: 1.4,
    armar: variante => {
      const color = alternar([BERMELLON, '#6f8fbd', '#6a9f7c'], variante);
      return [
        bloque(2.2, 0.8, 1, '#b98457', 0, 0, 0.1, 0.03),
        bloque(2.36, 0.09, 1.16, '#d8b083', 0, 0.8, 0.1, 0.02),
        ...aLosLados(lado =>
          [-0.42, 0.62].map(z => pieza(cilindro(0.04, 0.04, 1.9, 7), MADERA, lado * 1.08, 0.95, z))
        ),
        // el toldo a rayas, con su volado
        ...enFila(6, 0.42, (x, i) => [
          bloque(0.42, 0.06, 1.5, i % 2 ? BLANCO : color, x, 1.98, 0.14, 0.01, [0.2, 0, 0]),
          bloque(0.42, 0.2, 0.05, i % 2 ? BLANCO : color, x, 1.66, 0.87, 0.01)
        ]),
        ...enFila(4, 0.44, (x, i) =>
          pieza(esfera(0.12, 10, 7), alternar(['#e9c46c', '#d98a5f', '#e6d3b0'], i), x, 0.98, 0.18)
        ),
        ...farolito(-1.02, 1.5, 0.95, PAPEL, 0.15),
        ...farolito(1.02, 1.5, 0.95, PAPEL, 0.15)
      ];
    }
  },
  daruma: {
    nombre: 'Daruma',
    grupo: 'anime',
    variantes: 3,
    radio: 0.75,
    armar: variante => {
      const color = alternar([BERMELLON, '#dfb45e', '#6a9f7c'], variante);
      return [
        pieza(esfera(0.72, 28, 20), color, 0, 0.66, 0, undefined, [1, 0.96, 0.94]),
        // la cara es un casquete de la misma esfera, apenas más grande: así el borde queda redondo
        pieza(new THREE.SphereGeometry(0.735, 28, 8, 0, TAU, 0, 0.56), PAPEL, 0, 0.66, 0, [
          Math.PI / 2 - 0.36,
          0,
          0
        ]),
        ...aLosLados(lado => [
          pieza(esfera(0.15, 12, 9), BLANCO, lado * 0.2, 0.9, 0.63, undefined, [1, 1, 0.5]),
          pieza(esfera(0.07, 10, 7), TINTA, lado * 0.19, 0.9, 0.7, undefined, [1, 1, 0.5]),
          pieza(redondeada(0.27, 0.075, 0.06, 0.03), TINTA, lado * 0.21, 1.1, 0.6, [-0.35, 0, lado * 0.28]),
          pieza(aro(0.13, 0.025, Math.PI, 10, 5), '#e8bf55', lado * 0.26, 0.38, 0.6, [0.35, lado * 0.35, 0])
        ]),
        pieza(redondeada(0.2, 0.05, 0.05, 0.02), '#8d3f42', 0, 0.7, 0.73)
      ];
    }
  },
  gatosuerte: {
    nombre: 'Gato de la suerte',
    grupo: 'anime',
    variantes: 2,
    radio: 0.7,
    armar: variante => {
      const color = alternar([BLANCO, '#e4bd5c'], variante);
      return [
        pieza(esfera(0.52, 16, 12), color, 0, 0.5, 0, undefined, [1, 1.02, 0.86]),
        pieza(esfera(0.46, 18, 13), color, 0, 1.22, 0.04, undefined, [1.12, 0.92, 0.95]),
        ...aLosLados(lado => [
          pieza(cono(0.17, 0.3, 4), color, lado * 0.31, 1.62, 0.02, [0, Math.PI / 4, -lado * 0.25]),
          pieza(cono(0.09, 0.18, 4), '#d9818c', lado * 0.3, 1.6, 0.09, [0, Math.PI / 4, -lado * 0.25]),
          // los ojos cerrados, contentos
          pieza(aro(0.09, 0.022, Math.PI, 10, 5), TINTA, lado * 0.2, 1.25, 0.46, [0, lado * 0.35, 0]),
          pieza(esfera(0.07, 8, 6), '#e9a3ab', lado * 0.34, 1.12, 0.39, undefined, [1, 0.6, 0.4]),
          pieza(esfera(0.14, 10, 8), color, lado * 0.24, 0.12, 0.42)
        ]),
        pieza(esfera(0.045, 8, 6), '#c86a72', 0, 1.15, 0.49),
        pieza(aro(0.36, 0.055, TAU, 20, 7), BERMELLON, 0, 0.9, 0.03, [Math.PI / 2, 0, 0]),
        pieza(esfera(0.1, 12, 8), '#e8bf55', 0, 0.84, 0.4),
        // una pata llama a la suerte y la otra sostiene una moneda
        pieza(cilindro(0.11, 0.12, 0.62, 10), color, 0.52, 1.12, 0.12, [0.1, 0, -0.2]),
        pieza(esfera(0.15, 12, 9), color, 0.58, 1.46, 0.18),
        pieza(
          cilindro(0.24, 0.24, 0.06, 20),
          '#e8bf55',
          -0.12,
          0.46,
          0.47,
          [Math.PI / 2 - 0.1, 0, 0],
          [0.8, 1, 1.2]
        )
      ];
    }
  },
  koinobori: {
    nombre: 'Carpas de tela',
    grupo: 'anime',
    variantes: 1,
    radio: 0.7,
    armar: () => [
      pieza(cilindro(0.05, 0.08, 4.8, 8), '#d9d5cc', 0, 2.4, 0),
      pieza(esfera(0.13, 10, 8), '#e8bf55', 0, 4.86, 0),
      ...pezDeTela(4.35, 1.7, '#4f5f86'),
      ...pezDeTela(3.72, 1.45, BERMELLON),
      ...pezDeTela(3.16, 1.15, '#6a9f7c')
    ]
  },
  bambu: {
    nombre: 'Bambú',
    grupo: 'anime',
    variantes: 1,
    radio: 0.7,
    armar: () =>
      [
        [-0.3, 0.1, 3.4],
        [0.12, -0.24, 4.1],
        [0.36, 0.2, 2.9],
        [-0.05, 0.36, 2.4]
      ].flatMap(([x, z, alto], i) => [
        ...enFila(Math.round(alto / 0.6), 0.6, (y, n) =>
          pieza(cilindro(0.065, 0.07, 0.56, 8), n % 2 ? '#7fae72' : '#92bd80', x, y + alto / 2, z)
        ),
        ...enRonda(4, (a, n) =>
          pieza(
            esfera(0.3, 8, 6),
            n % 2 ? '#6a9f66' : '#84b579',
            x + Math.cos(a + i) * 0.3,
            alto - 0.15 - n * 0.32,
            z + Math.sin(a + i) * 0.3,
            [0, -a - i, -0.45],
            [1.25, 0.16, 0.36]
          )
        )
      ])
  },
  sombrilla: {
    nombre: 'Sombrilla de papel',
    grupo: 'anime',
    variantes: 3,
    radio: 1.2,
    armar: variante => {
      const color = alternar([BERMELLON, '#6f8fbd', '#8d76b0'], variante);
      return [
        pieza(cilindro(0.04, 0.04, 2.3, 8), MADERA, 0, 1.15, 0),
        pieza(cono(1.3, 0.55, 16), color, 0, 2.2, 0),
        pieza(cilindro(0.86, 1.06, 0.14, 16), PAPEL, 0, 2.13, 0),
        ...enRonda(16, a =>
          pieza(caja(1.36, 0.02, 0.025), '#7d4a48', Math.cos(a) * 0.64, 2.24, Math.sin(a) * 0.64, [
            0,
            -a,
            -0.4
          ])
        ),
        pieza(cilindro(0.07, 0.1, 0.18, 8), TINTA, 0, 2.52, 0)
      ];
    }
  },
  tren: {
    nombre: 'Tren',
    grupo: 'anime',
    variantes: 3,
    radio: 2.4,
    armar: variante => {
      const color = alternar(['#6a9f7c', BERMELLON, '#6f8fbd'], variante);
      const costado = (z: number): Pieza[] => [
        bloque(4.42, 0.24, 0.03, color, 0, 0.42, z, 0.01),
        bloque(4.42, 0.09, 0.03, color, 0, 1.42, z, 0.01),
        ...enFila(5, 0.72, (x, i) =>
          i % 2
            ? [
                bloque(0.5, 1.02, 0.04, '#dcd6cc', x, 0.36, z, 0.02),
                bloque(0.32, 0.44, 0.05, '#5d6f8d', x, 0.86, z, 0.02)
              ]
            : [
                bloque(0.6, 0.48, 0.04, '#5d6f8d', x, 0.86, z, 0.02),
                bloque(0.16, 0.48, 0.045, VIDRIO, x - 0.12, 0.86, z, 0.01)
              ]
        )
      ];
      return [
        bloque(4.4, 1.34, 1.6, '#f0ebe0', 0, 0.28, 0, 0.12),
        bloque(4.2, 0.13, 1.4, '#b9b8c2', 0, 1.6, 0, 0.05),
        bloque(1.1, 0.13, 0.7, METAL, 0.5, 1.72, 0, 0.03),
        ...costado(0.8),
        ...costado(-0.8),
        ...aLosLados(lado => [
          bloque(0.04, 0.5, 1.22, '#5d6f8d', lado * 2.2, 0.86, 0, 0.02),
          bloque(0.05, 0.24, 1.5, color, lado * 2.2, 0.42, 0, 0.02),
          ...[-0.52, 0.52].map(z => pieza(esfera(0.09, 10, 7), '#ffe9b0', lado * 2.22, 0.7, z))
        ]),
        ...[-1.5, -0.9, 0.9, 1.5].map(x =>
          pieza(cilindro(0.17, 0.17, 1.3, 12), '#565263', x, 0.17, 0, [Math.PI / 2, 0, 0])
        ),
        bloque(4.1, 0.16, 1.2, '#6b6677', 0, 0.16, 0, 0.02)
      ];
    }
  },
  templo: {
    nombre: 'Templo',
    grupo: 'anime',
    variantes: 1,
    radio: 2.4,
    armar: () => [
      bloque(4, 0.3, 3.4, PIEDRA, 0, 0, 0, 0.04),
      bloque(3, 1.5, 2.4, '#efe4d0', 0, 0.3, 0, 0.02),
      ...aLosLados(lado =>
        [-1.1, 1.1].map(z => pieza(cilindro(0.11, 0.11, 1.6, 9), BERMELLON, lado * 1.5, 1.1, z))
      ),
      bloque(1.1, 1.15, 0.05, '#8a5a44', 0, 0.3, 1.2, 0.02),
      ...enFila(4, 0.27, x => bloque(0.03, 1.1, 0.06, '#5f3d36', x, 0.32, 1.21, 0.01)),
      // dos techos, uno arriba del otro, con las puntas para arriba
      ...[
        [4.6, 1.85, 0.75],
        [3.1, 2.95, 0.7]
      ].flatMap(([ancho, y, alto]) => [
        pieza(cono(ancho * 0.7, alto, 4), '#5d6f8d', 0, y + alto / 2, 0, [0, Math.PI / 4, 0], [1, 1, 0.84]),
        bloque(ancho * 0.98, 0.09, ancho * 0.83, '#4c5a78', 0, y - 0.05, 0, 0.02)
      ]),
      bloque(1.9, 0.5, 1.5, '#efe4d0', 0, 2.42, 0, 0.02),
      pieza(cilindro(0.05, 0.05, 0.7, 8), '#e8bf55', 0, 3.9, 0),
      ...[3.75, 3.95].map(y => pieza(aro(0.11, 0.03, TAU, 14, 6), '#e8bf55', 0, y, 0, [Math.PI / 2, 0, 0]))
    ]
  },
  bici: {
    nombre: 'Bicicleta',
    grupo: 'anime',
    variantes: 3,
    radio: 0.9,
    armar: variante => {
      const color = alternar(['#6f8fbd', BERMELLON, '#6a9f7c'], variante);
      const cano = (largo: number, x: number, y: number, giro: number) =>
        pieza(cilindro(0.03, 0.03, largo, 7), color, x, y, 0, [0, 0, giro]);
      return [
        ...aLosLados(lado => [
          pieza(aro(0.34, 0.035, TAU, 24, 7), TINTA, lado * 0.6, 0.37, 0),
          pieza(cilindro(0.05, 0.05, 0.12, 8), METAL, lado * 0.6, 0.37, 0, [Math.PI / 2, 0, 0]),
          ...[0, 1, 2].map(i =>
            pieza(caja(0.66, 0.012, 0.012), METAL, lado * 0.6, 0.37, 0, [0, 0, (i * Math.PI) / 3])
          )
        ]),
        cano(0.72, -0.12, 0.62, 1.05),
        cano(0.62, -0.32, 0.38, Math.PI / 2 - 0.05),
        cano(0.56, -0.22, 0.62, 0.3),
        cano(0.78, 0.5, 0.7, 0.24),
        bloque(0.28, 0.07, 0.14, '#7d4a48', -0.31, 0.88, 0, 0.03),
        pieza(cilindro(0.022, 0.022, 0.5, 7), METAL, 0.41, 1.06, 0, [Math.PI / 2, 0, 0]),
        // el canasto de adelante
        bloque(0.28, 0.22, 0.34, '#d8b083', 0.68, 0.8, 0, 0.03)
      ];
    }
  },
  carpa: {
    nombre: 'Carpa koi',
    grupo: 'anime',
    variantes: 3,
    radio: 0.6,
    plano: true,
    armar: variante => {
      const [cuerpo, manchas] = alternar(
        [
          [BLANCO, '#d9694f'],
          ['#e9a95c', BLANCO],
          ['#e6dcc8', '#5d6f8d']
        ],
        variante
      );
      const cola = new THREE.Shape();
      cola.moveTo(-0.42, 0);
      cola.quadraticCurveTo(-0.72, 0.06, -0.86, 0.28);
      cola.quadraticCurveTo(-0.7, 0.02, -0.82, -0.24);
      cola.quadraticCurveTo(-0.66, -0.06, -0.42, 0);
      return [
        pintura(cola, cuerpo),
        pintura(ovalo(0.16, 0.34), cuerpo),
        pintura(ovalo(0.52, 0.17), cuerpo, 1),
        { ...pintura(ovalo(0.17, 0.12), manchas, 2), lugar: trio(0.2, 0.05, 0.01) },
        { ...pintura(ovalo(0.13, 0.1), manchas, 2), lugar: trio(-0.16, 0.05, -0.03) },
        ...aLosLados(lado => ({
          ...pintura(ovalo(0.028, 0.028), TINTA, 3),
          lugar: trio(0.4, 0.066, lado * 0.09)
        }))
      ];
    }
  },
  petalos: {
    nombre: 'Pétalos caídos',
    grupo: 'anime',
    variantes: 1,
    radio: 1.2,
    plano: true,
    armar: () =>
      Array.from({ length: 16 }, (_, i) => {
        const a = i * 2.4;
        const lejos = 0.28 * Math.sqrt(i + 0.6);
        return {
          ...pintura(ovalo(0.1, 0.06), i % 3 ? '#e9b3c1' : '#d68fa5'),
          lugar: trio(Math.cos(a) * lejos, 0.014, Math.sin(a) * lejos),
          giro: trio(0, a * 1.7, 0)
        };
      })
  }
};
