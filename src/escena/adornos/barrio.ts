/* Barrio: casas, autos y lo que hay en la vereda */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import { aLosLados, caja, cilindro, cono } from '../comun/piezas';
import {
  alternar,
  aro,
  AUTOS,
  BLANCO,
  bloque,
  enFila,
  esfera,
  MADERA,
  METAL,
  NEGRO,
  pieza,
  puerta,
  redondeada,
  techo,
  ventana,
  VIDRIO
} from './piezas';
import type { Adorno } from './tipos';

const CASAS: [string, string, string][] = [
  ['#ff9db0', '#7e57c8', '#3fae6a'],
  ['#8fe0c4', '#e2564f', '#ffd21f'],
  ['#c3a4f0', '#3f78d8', '#ff7fb6'],
  ['#ffe08a', '#c8643a', '#4aa8e8'],
  ['#8ecbf7', '#d14f8c', '#ffb02e']
];

export const BARRIO: Record<string, Adorno> = {
  casa: {
    nombre: 'Casa',
    grupo: 'barrio',
    variantes: 5,
    radio: 4.4,
    armar: v => {
      const [c, t, p] = alternar(CASAS, v);
      return [
        bloque(5.4, 3.3, 4.6, c, -0.5, 0, 0, 0.08),
        bloque(5.6, 0.3, 4.8, BLANCO, -0.5, 0, 0, 0.05),
        techo(6.3, 2.3, 5.2, t, -0.5, 3.2, 0),
        bloque(6.4, 0.22, 5.3, BLANCO, -0.5, 3.12, 0, 0.05),
        bloque(0.9, 2.1, 0.9, '#d9705a', -2.1, 4, -0.8, 0.05),
        bloque(1.1, 0.26, 1.1, BLANCO, -2.1, 6, -0.8, 0.05),
        bloque(2.5, 2.3, 3.8, c, 3.2, 0, 0.1, 0.08),
        bloque(2.9, 0.34, 4.3, t, 3.2, 2.3, 0.1, 0.06),
        bloque(1.9, 1.75, 0.14, BLANCO, 3.2, 0, 2, 0.04),
        ...[0.35, 0.75, 1.15, 1.55].map(y => pieza(caja(1.7, 0.05, 0.06), '#c9c5da', 3.2, y, 2.08)),
        ...puerta(-0.5, 2.32, p),
        ...ventana(-2.15, 1.75, 2.32),
        ...ventana(1.15, 1.75, 2.32),
        ...ventana(-0.5, 4.15, 2.62, 0.8, 0.8),
        ...ventana(-3.22, 1.8, 0.2, 1.2, 1.1, '#ffd84f', [0, -Math.PI / 2, 0])
      ];
    }
  },
  chalet: {
    nombre: 'Casa alta',
    grupo: 'barrio',
    variantes: 5,
    radio: 3.4,
    armar: v => {
      const [c, t, p] = alternar(CASAS, v + 2);
      return [
        bloque(3.8, 5.2, 3.8, c, 0, 0, 0, 0.08),
        bloque(4, 0.3, 4, BLANCO, 0, 0, 0, 0.05),
        bloque(4, 0.24, 4, BLANCO, 0, 2.65, 0, 0.05),
        pieza(new THREE.CylinderGeometry(0, 3.1, 2.4, 4, 1).rotateY(Math.PI / 4), t, 0, 6.4, 0),
        pieza(cilindro(0.06, 0.06, 0.9, 6), METAL, 0, 7.8, 0),
        pieza(cono(0.16, 0.5, 4), '#ffd21f', 0.2, 8.1, 0, [0, 0, -Math.PI / 2]),
        ...puerta(0, 1.92, p),
        ...ventana(-1.2, 1.6, 1.92, 0.7, 0.9),
        ...ventana(1.2, 1.6, 1.92, 0.7, 0.9),
        ...ventana(-0.9, 4, 1.92, 0.9, 1),
        ...ventana(0.9, 4, 1.92, 0.9, 1),
        ...aLosLados(s => ventana(s * 1.92, 4, 0, 1, 1, '#ffd84f', [0, (s * Math.PI) / 2, 0]))
      ];
    }
  },
  cerca: {
    nombre: 'Cerca',
    grupo: 'barrio',
    variantes: 3,
    radio: 1.3,
    armar: v => {
      const c = alternar([BLANCO, '#ffd21f', '#ff9cc8'], v);
      return [
        ...enFila(6, 0.46, x => [
          bloque(0.28, 0.8, 0.12, c, x, 0, 0, 0.03),
          pieza(
            new THREE.CylinderGeometry(0, 0.2, 0.2, 4, 1).rotateY(Math.PI / 4),
            c,
            x,
            0.89,
            0,
            undefined,
            [1, 1, 0.45]
          )
        ]),
        ...[0.24, 0.56].map(y => pieza(redondeada(2.76, 0.11, 0.1, 0.03), c, 0, y, -0.08))
      ];
    }
  },
  buzon: {
    nombre: 'Buzón',
    grupo: 'barrio',
    variantes: 3,
    radio: 0.5,
    armar: v => [
      bloque(0.14, 0.95, 0.14, MADERA, 0, 0, 0, 0.03),
      bloque(0.44, 0.22, 0.74, alternar(AUTOS, v + 1), 0, 0.9, 0, 0.03),
      pieza(
        new THREE.CylinderGeometry(0.22, 0.22, 0.74, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(
          Math.PI / 2
        ),
        alternar(AUTOS, v + 1),
        0,
        1.12,
        0,
        [0, 0, 0]
      ),
      pieza(cilindro(0.22, 0.22, 0.02, 16), BLANCO, 0, 1.12, 0.37, [Math.PI / 2, 0, 0]),
      bloque(0.05, 0.34, 0.05, '#ff4040', 0.26, 1.1, -0.1, 0.01),
      bloque(0.05, 0.15, 0.2, '#ff4040', 0.26, 1.36, -0.02, 0.01)
    ]
  },
  hidrante: {
    nombre: 'Hidrante',
    grupo: 'barrio',
    variantes: 2,
    radio: 0.5,
    armar: v => {
      const c = alternar(['#ff4a4a', '#ffd21f'], v);
      return [
        pieza(cilindro(0.26, 0.3, 0.12, 16), c, 0, 0.06, 0),
        pieza(cilindro(0.19, 0.21, 0.62, 16), c, 0, 0.4, 0),
        pieza(cilindro(0.27, 0.27, 0.09, 16), BLANCO, 0, 0.7, 0),
        pieza(esfera(0.2, 14, 8), c, 0, 0.74, 0),
        pieza(cilindro(0.05, 0.05, 0.14, 8), BLANCO, 0, 0.97, 0),
        ...aLosLados(s =>
          pieza(cilindro(0.09, 0.09, 0.2, 10), BLANCO, s * 0.24, 0.46, 0, [0, 0, Math.PI / 2])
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
      pieza(cilindro(0.2, 0.28, 0.3, 12), '#5a4d86', 0, 0.15, 0),
      pieza(cilindro(0.07, 0.09, 3.3, 10), '#5a4d86', 0, 1.8, 0),
      pieza(aro(0.4, 0.06, Math.PI / 2, 10, 8), '#5a4d86', 0.4, 3.4, 0, [0, 0, Math.PI / 2]),
      bloque(0.62, 0.16, 0.4, '#5a4d86', 0.72, 3.72, 0, 0.05),
      pieza(esfera(0.2, 12, 8), '#fff2a0', 0.74, 3.7, 0, undefined, [1.2, 0.7, 0.9])
    ]
  },
  auto: {
    nombre: 'Auto',
    grupo: 'barrio',
    variantes: 5,
    radio: 1.5,
    armar: v => {
      const c = alternar(AUTOS, v);
      return [
        bloque(2.5, 0.5, 1.2, c, 0, 0.22, 0, 0.14),
        bloque(1.4, 0.5, 1.06, c, -0.12, 0.66, 0, 0.16),
        bloque(1.42, 0.34, 0.94, VIDRIO, -0.12, 0.72, 0, 0.06),
        ...aLosLados(s => pieza(caja(1.16, 0.34, 0.03), VIDRIO, -0.12, 0.89, s * 0.53)),
        pieza(caja(0.09, 0.4, 1.1), c, -0.1, 0.88, 0),
        ...aLosLados(s =>
          [-0.78, 0.78].flatMap(x => [
            pieza(cilindro(0.27, 0.27, 0.2, 16), NEGRO, x, 0.27, s * 0.56, [Math.PI / 2, 0, 0]),
            pieza(cilindro(0.13, 0.13, 0.22, 12), '#e6e3f2', x, 0.27, s * 0.56, [Math.PI / 2, 0, 0])
          ])
        ),
        ...aLosLados(s => [
          pieza(esfera(0.1, 10, 7), '#fff2a0', 1.22, 0.52, s * 0.38),
          bloque(0.08, 0.12, 0.22, '#ff4a4a', -1.24, 0.42, s * 0.38, 0.02)
        ]),
        bloque(0.12, 0.14, 1.16, '#e6e3f2', 1.24, 0.24, 0, 0.03),
        bloque(0.12, 0.14, 1.16, '#e6e3f2', -1.24, 0.24, 0, 0.03)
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
      pieza(cilindro(0.38, 0.38, 0.09, 8).rotateY(Math.PI / 8), '#ff3b3b', 0, 1.95, 0.005, [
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
      ...aLosLados(s => [
        pieza(cilindro(0.035, 0.035, 0.8, 6), METAL, s * 0.28, 0.38, 0.16, [0.12, 0, s * -0.12]),
        pieza(cilindro(0.035, 0.035, 0.8, 6), METAL, s * 0.28, 0.38, -0.16, [-0.12, 0, s * -0.12])
      ]),
      pieza(new THREE.SphereGeometry(0.46, 18, 8, 0, TAU, Math.PI / 2, Math.PI / 2), '#ff4a4a', 0, 0.98, 0),
      pieza(cilindro(0.44, 0.44, 0.05, 18), NEGRO, 0, 0.97, 0),
      ...enFila(3, 0.24, x =>
        pieza(new THREE.CapsuleGeometry(0.055, 0.24, 2, 8), '#c2512e', x, 1.03, 0, [Math.PI / 2, 0, 0])
      ),
      pieza(
        new THREE.SphereGeometry(0.46, 18, 8, 0, TAU, 0, Math.PI / 2),
        '#ff4a4a',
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
    armar: v => [
      pieza(cilindro(1.35, 1.35, 0.5, 24), alternar(['#4fa8f0', '#ff86bd'], v), 0, 0.25, 0),
      pieza(aro(1.32, 0.1, TAU, 28), BLANCO, 0, 0.5, 0, [Math.PI / 2, 0, 0]),
      pieza(cilindro(1.24, 1.24, 0.02, 24), '#7fe3ff', 0, 0.47, 0),
      pieza(aro(0.26, 0.1, TAU, 18), '#ffd21f', 0.4, 0.52, 0.3, [Math.PI / 2, 0, 0]),
      pieza(esfera(0.2, 12, 8), '#ff5b6e', -0.5, 0.6, -0.3)
    ]
  }
};
