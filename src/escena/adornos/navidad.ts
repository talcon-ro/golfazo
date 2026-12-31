/* Navidad: árbol, muñeco de nieve, regalos, bastones de caramelo y todo lo que decora Nochebuena */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { aLosLados, caja, cilindro, cono, enRonda, trasladar, trio, type Pieza } from '../comun/piezas';
import { ramas } from './naturaleza';
import {
  bolaDeNieve,
  caramelo,
  CARBON,
  corona,
  deFrente,
  DORADO,
  espiral,
  estrella,
  festonDeNieve,
  formaDeBaston,
  JENGIBRE,
  lazo,
  LUCES,
  media,
  NIEVE,
  PAPELES,
  reno,
  ROJO,
  trineo,
  VERDE,
  VERDE_OSCURO
} from './navidadPiezas';
import {
  alternar,
  aro,
  BLANCO,
  bloque,
  esfera,
  MADERA,
  NEGRO,
  pieza,
  pintura,
  redondeada,
  techo
} from './piezas';
import type { Adorno } from './tipos';

export const NAVIDAD: Record<string, Adorno> = {
  arbolito: {
    nombre: 'Árbol de Navidad',
    grupo: 'navidad',
    variantes: 3,
    radio: 1.5,
    armar: variante => {
      const bolas = alternar(
        [
          [ROJO, DORADO],
          ['#5b7fb0', NIEVE],
          [DORADO, '#8b6aa8']
        ],
        variante
      );
      const pisos = [0, 1, 2, 3, 4];
      return [
        pieza(cilindro(0.2, 0.26, 0.7, 10), '#7d5338', 0, 0.35, 0),
        ...pisos.map(i =>
          pieza(ramas(1.5 - i * 0.27, 1.25 - i * 0.07), i % 2 ? VERDE_OSCURO : VERDE, 0, 0.55 + i * 0.62, 0, [
            0,
            i * 0.4,
            0
          ])
        ),
        // las bolas cuelgan de la punta de cada piso
        ...pisos.slice(0, 4).flatMap(i =>
          enRonda(7 - i, (a, j) => {
            const radio = (1.5 - i * 0.27) * 0.92;
            const giro = a + i * 0.6;
            return pieza(
              esfera(0.115, 12, 8),
              bolas[(i + j) % 2],
              Math.cos(giro) * radio,
              0.56 + i * 0.62,
              Math.sin(giro) * radio
            );
          })
        ),
        ...espiral(38, 4.5, [1.26, 0.86], [0.34, 3.5]),
        pieza(estrella(0.36, 0.12), '#f0cf78', 0, 4.36, 0)
      ];
    }
  },
  pinonevado: {
    nombre: 'Pino nevado',
    grupo: 'navidad',
    variantes: 2,
    radio: 1.2,
    armar: variante => [
      pieza(cilindro(0.15, 0.2, 0.6, 8), '#7d5338', 0, 0.3, 0),
      ...[0, 1, 2, 3].flatMap(i => {
        const [radio, alto, y] = [1.12 - i * 0.22, 1.15 - i * 0.08, 0.5 + i * 0.6];
        const giro = trio(0, i * 0.35, 0);
        return [
          pieza(ramas(radio, alto), alternar([VERDE_OSCURO, '#38606b'], variante), 0, y, 0, giro),
          // la nieve es el mismo cono, más chico y un poco más arriba: deja asomar las puntas
          pieza(ramas(radio * 0.8, alto * 0.86), NIEVE, 0, y + alto * 0.19, 0, giro)
        ];
      })
    ]
  },
  muneco: {
    nombre: 'Muñeco de nieve',
    grupo: 'navidad',
    variantes: 3,
    radio: 0.8,
    armar: variante => {
      const bufanda = alternar([ROJO, VERDE, '#4d6d9c'], variante);
      return [
        bolaDeNieve(0.68, 0.58),
        bolaDeNieve(0.5, 1.42),
        bolaDeNieve(0.37, 2.06),
        pieza(cono(0.07, 0.42, 10), '#d98a45', 0, 2.05, 0.52, [Math.PI / 2, 0, 0]),
        ...aLosLados(lado => [
          pieza(esfera(0.05, 8, 6), CARBON, lado * 0.13, 2.17, 0.32),
          pieza(cilindro(0.025, 0.035, 0.75, 6), '#6d4630', lado * 0.75, 1.62, 0, [0, 0, lado * -1.1]),
          pieza(cilindro(0.018, 0.022, 0.22, 5), '#6d4630', lado * 0.95, 1.8, 0, [0, 0, lado * -0.3])
        ]),
        ...[-2, -1, 0, 1, 2].map(i =>
          pieza(esfera(0.026, 6, 5), CARBON, i * 0.065, 1.9 + i * i * 0.014, 0.345)
        ),
        ...[1.6, 1.4, 1.2].map((y, i) => pieza(esfera(0.05, 8, 6), CARBON, 0, y, [0.46, 0.5, 0.45][i])),
        pieza(aro(0.33, 0.095, TAU, 20, 8), bufanda, 0, 1.8, 0, [Math.PI / 2, 0, 0]),
        bloque(0.18, 0.5, 0.08, bufanda, 0.2, 1.32, 0.42, 0.03, [-0.12, 0, 0.12]),
        pieza(cilindro(0.42, 0.42, 0.06, 18), CARBON, 0, 2.36, 0, [0, 0, 0.08]),
        pieza(cilindro(0.27, 0.25, 0.46, 18), CARBON, -0.02, 2.6, 0, [0, 0, 0.08]),
        pieza(cilindro(0.275, 0.27, 0.1, 18), bufanda, -0.005, 2.44, 0, [0, 0, 0.08])
      ];
    }
  },
  regalo: {
    nombre: 'Regalo',
    grupo: 'navidad',
    variantes: 5,
    radio: 0.95,
    armar: variante => {
      const [papel, cinta] = alternar(PAPELES, variante);
      return [
        bloque(1.4, 0.9, 1.4, papel, 0, 0, 0, 0.05),
        bloque(1.5, 0.26, 1.5, papel, 0, 0.84, 0, 0.05),
        bloque(0.26, 1.12, 1.52, cinta, 0, 0, 0, 0.02),
        bloque(1.52, 1.12, 0.26, cinta, 0, 0, 0, 0.02),
        ...lazo(1.25, cinta, 1.12)
      ];
    }
  },
  regalitos: {
    nombre: 'Pila de regalos',
    grupo: 'navidad',
    variantes: 3,
    radio: 1.3,
    armar: variante => {
      const uno = (i: number, tamano: number, x: number, y: number, z: number) =>
        NAVIDAD.regalo.armar(variante + i).map(q => ({
          ...q,
          lugar: (q.lugar ?? [0, 0, 0]).map((n, eje) => n * tamano + [x, y, z][eje]) as Pieza['lugar'],
          escala: typeof q.escala === 'object' ? (q.escala.map(n => n * tamano) as Pieza['escala']) : tamano
        }));
      return [
        ...uno(0, 0.85, -0.42, 0, -0.1),
        ...uno(1, 0.62, 0.68, 0, 0.12),
        ...uno(2, 0.5, 0.08, 0, 0.88),
        ...uno(3, 0.52, -0.4, 0.95, -0.12)
      ];
    }
  },
  lazo: {
    nombre: 'Moño gigante',
    grupo: 'navidad',
    variantes: 3,
    radio: 1.2,
    armar: variante => lazo(3, alternar(['#ecdcae', ROJO, NIEVE], variante), 0.12)
  },
  baston: {
    nombre: 'Bastón de caramelo',
    grupo: 'navidad',
    variantes: 2,
    radio: 0.6,
    armar: variante =>
      trasladar(
        caramelo(formaDeBaston(2.5, 0.42), 0.13, [BLANCO, alternar([ROJO, VERDE], variante)]),
        -0.42,
        0,
        0
      )
  },
  farolnevado: {
    nombre: 'Farol nevado',
    grupo: 'navidad',
    variantes: 1,
    radio: 0.6,
    armar: () => [
      pieza(cilindro(0.24, 0.3, 0.22, 10), CARBON, 0, 0.11, 0),
      pieza(cilindro(0.065, 0.085, 2.5, 10), CARBON, 0, 1.4, 0),
      pieza(cilindro(0.2, 0.12, 0.12, 8), CARBON, 0, 2.66, 0),
      pieza(cilindro(0.24, 0.17, 0.46, 6), '#ffe2a0', 0, 2.94, 0),
      ...enRonda(6, a =>
        pieza(cilindro(0.018, 0.018, 0.48, 4), CARBON, Math.cos(a) * 0.21, 2.94, Math.sin(a) * 0.21)
      ),
      pieza(cono(0.34, 0.26, 6), CARBON, 0, 3.28, 0),
      pieza(cono(0.31, 0.24, 12), NIEVE, 0, 3.36, 0),
      ...corona(0.32, 1.98, 0.1)
    ]
  },
  jengibre: {
    nombre: 'Casita de jengibre',
    grupo: 'navidad',
    variantes: 2,
    radio: 2,
    armar: variante => {
      const caramelos = alternar(
        [
          [ROJO, VERDE],
          ['#6f9fc9', '#d98ab0']
        ],
        variante
      );
      return [
        bloque(2.8, 1.7, 2.4, JENGIBRE, 0, 0, 0, 0.06),
        techo(2.8, 1.5, 2.4, JENGIBRE, 0, 1.68, 0),
        ...aLosLados(lado => {
          const angulo = lado * -0.82;
          return [
            // el faldón de glasé, con sus confites
            pieza(redondeada(2.3, 0.2, 2.9, 0.08), NIEVE, lado * 0.82, 2.5, 0, [0, 0, angulo]),
            ...[-0.95, 0, 0.95].flatMap((z, i) =>
              [-0.6, 0.15, 0.85].map((s, j) =>
                pieza(
                  esfera(0.14, 10, 7),
                  caramelos[(i + j) % 2],
                  lado * (0.9 + s * Math.cos(0.82)),
                  2.62 - s * Math.sin(0.82),
                  z
                )
              )
            ),
            ...trasladar(caramelo(formaDeBaston(1.6, 0.01), 0.1, [BLANCO, ROJO]), lado * 1.32, 0, 1.24),
            pieza(caja(0.5, 0.5, 0.06), '#ffe2a0', lado * 0.86, 0.98, 1.21),
            ...enRonda(4, a =>
              pieza(
                caja(0.62, 0.07, 0.05),
                NIEVE,
                lado * 0.86 + Math.cos(a) * 0.28,
                0.98 + Math.sin(a) * 0.28,
                1.24,
                [0, 0, a + Math.PI / 2]
              )
            )
          ];
        }),
        bloque(0.72, 1.12, 0.1, '#6d3d22', 0, 0, 1.2, 0.04),
        pieza(esfera(0.06, 8, 6), DORADO, 0.22, 0.56, 1.28),
        ...festonDeNieve(2.7, 1.72, 1.24, 8),
        bloque(0.46, 0.8, 0.46, JENGIBRE, 0.8, 2.5, -0.5, 0.04),
        bloque(0.56, 0.16, 0.56, NIEVE, 0.8, 3.26, -0.5, 0.06)
      ];
    }
  },
  reno: {
    nombre: 'Reno',
    grupo: 'navidad',
    variantes: 2,
    radio: 1.1,
    armar: variante => deFrente(reno(variante === 0))
  },
  trineo: {
    nombre: 'Trineo',
    grupo: 'navidad',
    variantes: 2,
    radio: 1.5,
    armar: variante => deFrente(trineo(alternar([ROJO, VERDE], variante)))
  },
  hogar: {
    nombre: 'Hogar con medias',
    grupo: 'navidad',
    variantes: 1,
    radio: 1.6,
    armar: () => [
      ...aLosLados(lado => bloque(0.7, 1.5, 0.9, '#a5674a', lado * 1.05, 0, 0, 0.04)),
      bloque(1.6, 1.5, 0.3, '#3a2c2c', 0, 0, -0.28, 0.02),
      bloque(2.8, 0.42, 0.9, '#a5674a', 0, 1.32, 0, 0.04),
      bloque(3.1, 0.18, 1.14, MADERA, 0, 1.72, 0.04, 0.05),
      bloque(2.1, 1.5, 0.7, '#a5674a', 0, 1.88, -0.1, 0.04),
      // los leños y el fuego
      ...aLosLados(lado =>
        pieza(cilindro(0.1, 0.1, 0.95, 8), '#6d4630', 0, 0.14, lado * 0.14 + 0.05, [
          0,
          lado * 0.35,
          Math.PI / 2
        ])
      ),
      pieza(cono(0.3, 0.85, 8), '#d97a3a', 0, 0.62, 0),
      pieza(cono(0.2, 0.55, 8), '#d97a3a', -0.27, 0.46, 0.05, [0, 0, 0.2]),
      pieza(cono(0.2, 0.6, 8), '#d97a3a', 0.27, 0.48, 0.05, [0, 0, -0.2]),
      pieza(cono(0.17, 0.52, 8), '#f3cf6e', 0, 0.5, 0.16),
      ...media(-0.95, 1.1, 0.56, ROJO),
      ...media(-0.32, 1.1, 0.56, VERDE),
      ...media(0.3, 1.1, 0.56, '#4d6d9c'),
      ...media(0.92, 1.1, 0.56, ROJO),
      ...corona(0.42, 2.66, 0.28)
    ]
  },
  soldadito: {
    nombre: 'Soldadito',
    grupo: 'navidad',
    variantes: 2,
    radio: 0.7,
    armar: variante => {
      const saco = alternar([ROJO, '#4d6d9c'], variante);
      return [
        bloque(0.95, 0.2, 0.75, VERDE, 0, 0, 0, 0.05),
        ...aLosLados(lado => [
          pieza(cilindro(0.15, 0.14, 0.75, 12), BLANCO, lado * 0.18, 0.62, 0),
          pieza(cilindro(0.16, 0.17, 0.3, 12), NEGRO, lado * 0.18, 0.34, 0),
          pieza(cilindro(0.1, 0.1, 0.72, 10), saco, lado * 0.45, 1.36, 0, [0, 0, lado * 0.08]),
          pieza(esfera(0.11, 10, 8), '#e6c2a0', lado * 0.48, 0.98, 0),
          pieza(esfera(0.13, 10, 6), DORADO, lado * 0.42, 1.72, 0, undefined, [1, 0.5, 1]),
          pieza(esfera(0.038, 8, 6), CARBON, lado * 0.1, 2.1, 0.24)
        ]),
        pieza(cilindro(0.34, 0.31, 0.82, 16), saco, 0, 1.36, 0),
        pieza(cilindro(0.35, 0.35, 0.1, 16), NEGRO, 0, 1.06, 0),
        ...[1.62, 1.44, 1.26].map(y => pieza(esfera(0.045, 8, 6), DORADO, 0, y, 0.34)),
        pieza(cilindro(0.25, 0.25, 0.44, 16), '#e6c2a0', 0, 2.02, 0),
        ...aLosLados(lado =>
          pieza(esfera(0.09, 8, 6), NEGRO, lado * 0.08, 1.96, 0.25, [0, 0, lado * -0.3], [1.1, 0.4, 0.6])
        ),
        pieza(caja(0.14, 0.06, 0.04), BLANCO, 0, 1.89, 0.25),
        pieza(cilindro(0.29, 0.26, 0.56, 16), NEGRO, 0, 2.48, 0),
        pieza(cilindro(0.3, 0.3, 0.07, 16), DORADO, 0, 2.24, 0),
        pieza(estrella(0.12, 0.05), DORADO, 0, 2.5, 0.29),
        pieza(esfera(0.1, 8, 6), ROJO, 0, 2.82, 0, undefined, [0.8, 1.3, 0.8])
      ];
    }
  },
  trencito: {
    nombre: 'Trencito',
    grupo: 'navidad',
    variantes: 2,
    radio: 1.4,
    armar: variante => {
      const pintado = alternar([ROJO, VERDE], variante);
      return [
        bloque(2.4, 0.2, 0.9, CARBON, 0, 0.2, 0, 0.05),
        pieza(cilindro(0.36, 0.36, 1.35, 18), pintado, 0.42, 0.74, 0, [0, 0, Math.PI / 2]),
        ...[-0.1, 0.35, 0.8].map(x =>
          pieza(cilindro(0.375, 0.375, 0.07, 18), DORADO, x, 0.74, 0, [0, 0, Math.PI / 2])
        ),
        bloque(0.8, 0.95, 0.92, VERDE_OSCURO, -0.72, 0.38, 0, 0.05),
        bloque(1, 0.12, 1.1, pintado, -0.72, 1.3, 0, 0.05),
        pieza(cilindro(0.13, 0.1, 0.42, 12), CARBON, 0.82, 1.2, 0),
        pieza(cilindro(0.17, 0.17, 0.07, 12), DORADO, 0.82, 1.42, 0),
        pieza(esfera(0.12, 10, 7), DORADO, 0.3, 1.13, 0),
        pieza(cono(0.3, 0.3, 4), DORADO, 1.2, 0.28, 0, [0, 0, -Math.PI / 2]),
        ...aLosLados(lado => [
          pieza(caja(0.4, 0.34, 0.03), '#ffe2a0', -0.72, 0.98, lado * 0.47),
          ...[-0.75, 0.05, 0.75].map(x =>
            pieza(cilindro(0.2, 0.2, 0.1, 14), DORADO, x, 0.2, lado * 0.46, [Math.PI / 2, 0, 0])
          )
        ])
      ];
    }
  },
  arconieve: {
    nombre: 'Arco de Navidad',
    grupo: 'navidad',
    variantes: 1,
    radio: 3.2,
    armar: () => {
      /** el arco, de pilar a pilar */
      const en = (k: number): [number, number] => [
        -2.9 * Math.cos(k * Math.PI),
        2.6 + Math.sin(k * Math.PI) * 1.5
      ];
      return [
        ...aLosLados(lado =>
          trasladar(caramelo(formaDeBaston(2.7, 0.01), 0.24, [BLANCO, ROJO]), lado * 2.9, 0, 0)
        ),
        ...Array.from({ length: 27 }, (_, i) => {
          const [x, y] = en(i / 26);
          return pieza(esfera(0.3, 10, 7), i % 2 ? VERDE : VERDE_OSCURO, x, y, 0);
        }),
        ...Array.from({ length: 14 }, (_, i) => {
          const [x, y] = en((i + 0.5) / 14);
          return pieza(esfera(0.1, 10, 7), LUCES[i % 4], x, y, 0.27);
        }),
        ...lazo(1.9, ROJO, 3.92, 0.24)
      ];
    }
  },
  copo: {
    nombre: 'Copo de nieve',
    grupo: 'navidad',
    variantes: 2,
    radio: 1.2,
    plano: true,
    armar: variante => {
      const color = alternar([NIEVE, '#9fc0dc'], variante);
      const barra = (largo: number, ancho: number, desde: number, giro: number, corre = 0, cruza = 0) => {
        const c = Math.cos(giro);
        const s = Math.sin(giro);
        const forma = new THREE.Shape();
        [
          [desde, -ancho / 2],
          [desde + largo, -ancho / 2],
          [desde + largo, ancho / 2],
          [desde, ancho / 2]
        ].forEach(([u, v], i) => {
          // la ramita se inclina antes de girar con su brazo
          const x = corre + u * Math.cos(cruza) - v * Math.sin(cruza);
          const y = u * Math.sin(cruza) + v * Math.cos(cruza);
          forma[i ? 'lineTo' : 'moveTo'](x * c - y * s, x * s + y * c);
        });
        return pintura(forma, color);
      };

      return enRonda(6, a => [
        barra(1.1, 0.1, 0, a),
        ...aLosLados(lado => [
          barra(0.4, 0.08, 0, a, 0.48, lado * 0.95),
          barra(0.26, 0.08, 0, a, 0.8, lado * 0.95)
        ])
      ]);
    }
  }
};
