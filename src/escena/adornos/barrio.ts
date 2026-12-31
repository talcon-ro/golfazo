/* Barrio: casas, autos y lo que hay en la vereda */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { aLosLados, caja, cilindro, cono, enRonda, girar, trasladar } from '../comun/piezas';
import {
  alternar,
  aro,
  AUTOS,
  BLANCO,
  bloque,
  chimenea,
  enFila,
  esfera,
  follaje,
  MARCO,
  METAL,
  NEGRO,
  pieza,
  puerta,
  rayita,
  tejado,
  ventana,
  VIDRIO
} from './piezas';
import type { Adorno } from './tipos';

/** pared, tejas y puerta */
const CASAS: [string, string, string][] = [
  ['#dca681', '#a05a40', '#5f9a8c'],
  ['#cf9cc6', '#6f4a35', '#8a6fb8'],
  ['#e2d09a', '#855230', '#cd6b60'],
  ['#b8a4d8', '#7d5238', '#d9b04e'],
  ['#a9c3a0', '#6a5a86', '#c9655a']
];

/** El arbustito que va junto a la puerta */
const MATITA: [number, number, number, number][] = [
  [0, 0.3, 0, 0.42],
  [0.42, 0.24, 0.05, 0.32],
  [-0.38, 0.22, 0.08, 0.3]
];

export const BARRIO: Record<string, Adorno> = {
  casa: {
    nombre: 'Casa',
    grupo: 'barrio',
    variantes: 5,
    radio: 4.4,
    armar: variante => {
      const [pared, tejas, hoja] = alternar(CASAS, variante);
      return [
        pieza(caja(5.4, 3.5, 4.4), pared, -0.7, 1.75, 0),
        ...tejado({ ancho: 5.4, alto: 1.7, fondo: 4.4 }, tejas, pared, [-0.7, 3.5, 0]),
        ...chimenea(1, 4, -0.9, 1.9),
        // el garaje, más bajo y con el techo de frente
        pieza(caja(2.7, 2.3, 4), pared, 3.2, 1.15, 0.2),
        ...trasladar(
          girar(tejado({ ancho: 4, alto: 0.95, fondo: 2.7 }, tejas, pared, [0, 0, 0]), Math.PI / 2),
          3.2,
          2.3,
          0.2
        ),
        pieza(caja(2.1, 1.75, 0.1), '#ecdcc8', 3.2, 0.88, 2.22),
        ...[0.45, 0.88, 1.31].map(y => pieza(caja(2.1, 0.04, 0.04), MARCO, 3.2, y, 2.28)),
        ...puerta(0.2, 2.22, hoja),
        // el ventanal que sale de la pared, con su techito
        pieza(cilindro(1.05, 1.05, 1.5, 6), pared, -2.1, 0.95, 2),
        pieza(cilindro(1.08, 1.08, 1, 6), VIDRIO, -2.1, 1.35, 2),
        ...enRonda(6, angulo =>
          pieza(
            caja(0.1, 1.02, 0.1),
            MARCO,
            -2.1 + Math.sin(angulo) * 1.06,
            1.35,
            2 + Math.cos(angulo) * 1.06
          )
        ),
        pieza(cono(1.35, 0.65, 6), tejas, -2.1, 2.18, 2),
        ...ventana(-2.1, 3, 2.24, 1.5, 0.6),
        ...ventana(0.6, 3, 2.24, 1.5, 0.6),
        ...ventana(-3.42, 2, -0.2, 1.3, 1.1, undefined, [0, -Math.PI / 2, 0]),
        ...trasladar(follaje(MATITA, '#7fae35'), 1.35, 0, 2.7)
      ];
    }
  },
  chalet: {
    nombre: 'Casa alta',
    grupo: 'barrio',
    variantes: 5,
    radio: 3.4,
    armar: variante => {
      const [pared, tejas, hoja] = alternar(CASAS, variante + 1);
      return [
        pieza(caja(3.9, 5.4, 3.8), pared, 0, 2.7, 0),
        pieza(caja(4.05, 0.14, 3.95), MARCO, 0, 2.8, 0),
        ...trasladar(
          girar(tejado({ ancho: 3.8, alto: 2.2, fondo: 3.9 }, tejas, pared, [0, 0, 0]), Math.PI / 2),
          0,
          5.4,
          0
        ),
        ...chimenea(1.1, 5.7, -1, 2.1),
        // el alero de la entrada, con sus dos postes
        pieza(caja(2.4, 0.16, 1.3), tejas, 0, 2.62, 2.4, [0.22, 0, 0]),
        ...aLosLados(lado => pieza(caja(0.14, 2.5, 0.14), BLANCO, lado * 1.05, 1.25, 2.9)),
        ...puerta(0, 1.92, hoja),
        ...aLosLados(lado => [
          ...ventana(lado * 1.35, 1.5, 1.94, 0.7, 1),
          ...ventana(lado * 1, 4.1, 1.94, 1, 1.1),
          ...ventana(lado * 1.97, 4.1, 0, 1.1, 1.1, undefined, [0, (lado * Math.PI) / 2, 0])
        ]),
        pieza(cilindro(0.34, 0.34, 0.08, 16), MARCO, 0, 6.2, 1.96, [Math.PI / 2, 0, 0]),
        pieza(cilindro(0.26, 0.26, 0.1, 16), VIDRIO, 0, 6.2, 1.98, [Math.PI / 2, 0, 0])
      ];
    }
  },
  cerca: {
    nombre: 'Cerca',
    grupo: 'barrio',
    variantes: 3,
    radio: 1.3,
    armar: variante => {
      const c = alternar(['#c28f4a', BLANCO, '#a5663a'], variante);
      return [
        ...enFila(7, 0.39, (x, i) => [
          // tablas desparejas, como clavadas a mano
          pieza(caja(0.33, 0.86 + ((i * 5) % 3) * 0.05, 0.08), c, x, 0.45, 0, [0, 0, ((i % 3) - 1) * 0.025]),
          rayita(0.16, x + 0.04, 0.3 + ((i * 3) % 4) * 0.13, 0.05, [0, 0, 1.45])
        ]),
        ...[0.24, 0.62].map(y => pieza(caja(2.76, 0.1, 0.07), c, 0, y, -0.08))
      ];
    }
  },
  buzon: {
    nombre: 'Buzón',
    grupo: 'barrio',
    variantes: 3,
    radio: 0.5,
    armar: variante => {
      const c = alternar(['#5f719c', '#b84f47', '#8f8a9c'], variante);
      return [
        bloque(0.14, 0.95, 0.14, '#c28f4a', 0, 0, 0, 0.01, [0, 0, 0.04]),
        bloque(0.44, 0.22, 0.74, c, 0, 0.9, 0, 0.02),
        pieza(
          new THREE.CylinderGeometry(0.22, 0.22, 0.74, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(
            Math.PI / 2
          ),
          c,
          0,
          1.12,
          0
        ),
        pieza(cilindro(0.19, 0.19, 0.02, 14), new THREE.Color(c).multiplyScalar(0.6), 0, 1.12, 0.37, [
          Math.PI / 2,
          0,
          0
        ]),
        bloque(0.04, 0.34, 0.05, '#c9433d', 0.26, 1.1, -0.1, 0.01),
        bloque(0.04, 0.14, 0.2, '#c9433d', 0.26, 1.34, -0.02, 0.01)
      ];
    }
  },
  hidrante: {
    nombre: 'Hidrante',
    grupo: 'barrio',
    variantes: 2,
    radio: 0.5,
    armar: variante => {
      const c = alternar(['#c9433d', '#d9b64a'], variante);
      return [
        pieza(cilindro(0.26, 0.3, 0.12, 16), c, 0, 0.06, 0),
        pieza(cilindro(0.19, 0.21, 0.62, 16), c, 0, 0.4, 0),
        pieza(cilindro(0.27, 0.27, 0.09, 16), BLANCO, 0, 0.7, 0),
        pieza(esfera(0.2, 14, 8), c, 0, 0.74, 0),
        pieza(cilindro(0.05, 0.05, 0.14, 8), BLANCO, 0, 0.97, 0),
        ...aLosLados(lado =>
          pieza(cilindro(0.09, 0.09, 0.2, 10), BLANCO, lado * 0.24, 0.46, 0, [0, 0, Math.PI / 2])
        ),
        pieza(cilindro(0.12, 0.12, 0.16, 12), BLANCO, 0, 0.4, 0.22, [Math.PI / 2, 0, 0])
      ];
    }
  },
  farol: {
    nombre: 'Farol',
    grupo: 'barrio',
    variantes: 1,
    radio: 0.6,
    armar: () => [
      pieza(cilindro(0.16, 0.22, 0.3, 10), '#7d7f8c', 0, 0.15, 0),
      pieza(cilindro(0.06, 0.08, 3.5, 8), '#8f919e', 0, 1.9, 0),
      pieza(aro(0.4, 0.05, Math.PI / 2, 8, 6), '#8f919e', 0.4, 3.6, 0, [0, 0, Math.PI / 2]),
      bloque(0.66, 0.14, 0.36, '#7d7f8c', 0.74, 3.92, 0, 0.04),
      pieza(esfera(0.18, 10, 6), '#f3e3a0', 0.76, 3.92, 0, undefined, [1.3, 0.6, 0.9])
    ]
  },
  auto: {
    nombre: 'Auto',
    grupo: 'barrio',
    variantes: 5,
    radio: 1.5,
    armar: variante => {
      const c = alternar(AUTOS, variante);
      const sombra = new THREE.Color(c).multiplyScalar(0.72);
      return [
        // un sedán largo y cuadradón, con la trompa y la cola planas
        bloque(2.56, 0.42, 1.2, c, 0, 0.26, 0, 0.05),
        pieza(caja(2.58, 0.06, 1.22), sombra, 0, 0.42, 0),
        pieza(new THREE.CylinderGeometry(0.62, 0.92, 0.46, 4, 1).rotateY(Math.PI / 4), VIDRIO, -0.16, 0.9, 0),
        pieza(caja(0.92, 0.07, 0.94), c, -0.16, 1.13, 0),
        ...aLosLados(lado => [
          pieza(caja(0.07, 0.46, 0.05), c, -0.16, 0.9, lado * 0.54, [lado * -0.42, 0, 0]),
          pieza(caja(0.16, 0.04, 0.03), sombra, 0.16, 0.6, lado * 0.61),
          pieza(caja(0.16, 0.04, 0.03), sombra, -0.6, 0.6, lado * 0.61),
          ...[-0.8, 0.8].flatMap(x => [
            pieza(cilindro(0.27, 0.27, 0.18, 14), NEGRO, x, 0.27, lado * 0.56, [Math.PI / 2, 0, 0]),
            pieza(cilindro(0.14, 0.14, 0.2, 10), '#d5d3da', x, 0.27, lado * 0.56, [Math.PI / 2, 0, 0])
          ]),
          pieza(cilindro(0.1, 0.1, 0.06, 10), '#f3e3a0', 1.29, 0.52, lado * 0.42, [0, 0, Math.PI / 2]),
          pieza(caja(0.05, 0.26, 0.14), '#d9663a', -1.29, 0.5, lado * 0.5)
        ]),
        pieza(caja(0.1, 0.12, 1.24), '#c3c1cb', 1.28, 0.3, 0),
        pieza(caja(0.1, 0.12, 1.24), '#c3c1cb', -1.28, 0.3, 0),
        pieza(caja(0.03, 0.13, 0.34), '#4f86a8', -1.34, 0.34, 0)
      ];
    }
  },
  parada: {
    nombre: 'Cartel de pare',
    grupo: 'barrio',
    variantes: 1,
    radio: 0.5,
    armar: () => [
      pieza(cilindro(0.05, 0.05, 1.8, 8), METAL, 0, 0.9, 0),
      pieza(cilindro(0.44, 0.44, 0.07, 8).rotateY(Math.PI / 8), BLANCO, 0, 1.95, 0, [Math.PI / 2, 0, 0]),
      pieza(cilindro(0.38, 0.38, 0.09, 8).rotateY(Math.PI / 8), '#c0392f', 0, 1.95, 0.005, [
        Math.PI / 2,
        0,
        0
      ]),
      bloque(0.42, 0.11, 0.04, BLANCO, 0, 1.895, 0.05, 0.01)
    ]
  },
  parrilla: {
    nombre: 'Parrilla',
    grupo: 'barrio',
    variantes: 1,
    radio: 0.6,
    armar: () => [
      ...aLosLados(lado => [
        pieza(cilindro(0.035, 0.035, 0.8, 6), METAL, lado * 0.28, 0.38, 0.16, [0.12, 0, lado * -0.12]),
        pieza(cilindro(0.035, 0.035, 0.8, 6), METAL, lado * 0.28, 0.38, -0.16, [-0.12, 0, lado * -0.12])
      ]),
      pieza(new THREE.SphereGeometry(0.46, 18, 8, 0, TAU, Math.PI / 2, Math.PI / 2), '#c9433d', 0, 0.98, 0),
      pieza(cilindro(0.44, 0.44, 0.05, 18), NEGRO, 0, 0.97, 0),
      ...enFila(3, 0.24, x =>
        pieza(new THREE.CapsuleGeometry(0.055, 0.24, 2, 8), '#a5522e', x, 1.03, 0, [Math.PI / 2, 0, 0])
      ),
      pieza(
        new THREE.SphereGeometry(0.46, 18, 8, 0, TAU, 0, Math.PI / 2),
        '#c9433d',
        0,
        1.1,
        -0.42,
        [-1.15, 0, 0]
      )
    ]
  },
  piletita: {
    nombre: 'Pelopincho',
    grupo: 'barrio',
    variantes: 2,
    radio: 1.5,
    armar: variante => [
      pieza(cilindro(1.35, 1.35, 0.5, 24), alternar(['#6f9fc9', '#d98a9e'], variante), 0, 0.25, 0),
      pieza(aro(1.32, 0.1, TAU, 28), BLANCO, 0, 0.5, 0, [Math.PI / 2, 0, 0]),
      pieza(cilindro(1.24, 1.24, 0.02, 24), '#7ccbd6', 0, 0.47, 0),
      pieza(aro(0.26, 0.1, TAU, 18), '#e3b84a', 0.4, 0.52, 0.3, [Math.PI / 2, 0, 0]),
      pieza(esfera(0.2, 12, 8), '#cf5a52', -0.5, 0.6, -0.3)
    ]
  }
};
