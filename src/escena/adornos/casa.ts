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
  NEGRO,
  pieza,
  rayita,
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
    armar: variante => {
      const c = alternar(['#a55a20', '#7a5aa0', '#a8453f', '#5a7fa8'], variante);
      const costura = new THREE.Color(c).multiplyScalar(0.45);
      return [
        bloque(3.4, 0.42, 1.3, c, 0, 0.08, 0, 0.08),
        // el respaldo es más alto en el medio
        pieza(caja(3.3, 0.7, 0.36), c, 0, 0.55, -0.5),
        pieza(cilindro(1.72, 1.72, 0.36, 28), c, 0, 0.75, -0.5, [Math.PI / 2, 0, 0], [1, 1, 0.24]),
        ...aLosLados(lado => [
          bloque(0.42, 0.62, 1.34, c, lado * 1.55, 0.08, 0.02, 0.06),
          pieza(cilindro(0.25, 0.25, 1.36, 14), c, lado * 1.55, 0.7, 0.02, [Math.PI / 2, 0, 0]),
          pieza(aro(0.13, 0.018, TAU, 14, 4), costura, lado * 1.55, 0.7, 0.71)
        ]),
        ...enFila(3, 0.9, x => bloque(0.88, 0.2, 0.96, c, x, 0.46, 0.12, 0.07)),
        ...enFila(3, 0.9, x => [
          rayita(0.13, x, 0.9, -0.305, [0, 0, 0.8], '#4a2a14'),
          rayita(0.13, x, 0.9, -0.305, [0, 0, -0.8], '#4a2a14')
        ]),
        ...aLosLados(lado =>
          aLosLados(q => pieza(cilindro(0.07, 0.05, 0.12, 8), '#4a2a14', lado * 1.5, 0.06, q * 0.5))
        )
      ];
    }
  },
  tele: {
    nombre: 'Televisor',
    grupo: 'casa',
    variantes: 2,
    radio: 1,
    armar: variante => {
      const c = alternar(['#6d64a0', '#a9682f'], variante);
      const oscuro = new THREE.Color(c).multiplyScalar(0.55);
      return [
        bloque(1.7, 0.3, 0.9, '#7f4f8c', 0, 0.28, 0, 0.02),
        ...aLosLados(lado =>
          aLosLados(q => pieza(caja(0.1, 0.3, 0.1), '#7f4f8c', lado * 0.74, 0.15, q * 0.36))
        ),
        bloque(1.5, 1.15, 0.8, c, 0, 0.58, 0, 0.05),
        bloque(1.04, 0.9, 0.1, oscuro, -0.16, 0.7, 0.38, 0.1),
        bloque(0.9, 0.76, 0.1, '#9fd4d6', -0.16, 0.77, 0.4, 0.14),
        rayita(0.3, -0.34, 1.3, 0.46, [0, 0, 0.8], BLANCO),
        rayita(0.16, -0.22, 1.22, 0.46, [0, 0, 0.8], BLANCO),
        ...[1.42, 1.16].map(y =>
          pieza(cilindro(0.09, 0.09, 0.08, 10), '#d9c08a', 0.56, y, 0.4, [Math.PI / 2, 0, 0])
        ),
        ...[0.84, 0.92, 1].map(y => pieza(caja(0.2, 0.03, 0.04), oscuro, 0.56, y, 0.41)),
        // la antena, una patita más larga que la otra
        pieza(esfera(0.17, 12, 6), '#5a5f78', 0, 1.74, 0, undefined, [1, 0.7, 1]),
        pieza(cilindro(0.018, 0.018, 1, 5), NEGRO, 0.3, 2.12, 0, [0, 0, -0.6]),
        pieza(cilindro(0.018, 0.018, 0.8, 5), NEGRO, -0.26, 2.05, 0, [0, 0, 0.62])
      ];
    }
  },
  lampara: {
    nombre: 'Lámpara',
    grupo: 'casa',
    variantes: 3,
    radio: 0.6,
    armar: variante => {
      const pantalla = alternar(['#c96a3f', '#9a5fb0', '#d9b65a'], variante);
      const pliegue = new THREE.Color(pantalla).multiplyScalar(0.6);
      return [
        pieza(cilindro(0.3, 0.36, 0.1, 16), '#8a5fa8', 0, 0.05, 0),
        pieza(cilindro(0.045, 0.045, 1.9, 8), '#8a5fa8', 0, 1, 0),
        pieza(new THREE.CylinderGeometry(0.27, 0.56, 0.66, 18, 1), pantalla, 0, 2.1, 0),
        ...enRonda(12, angulo =>
          pieza(caja(0.02, 0.66, 0.02), pliegue, Math.sin(angulo) * 0.425, 2.1, Math.cos(angulo) * 0.425, [
            -Math.cos(angulo) * 0.41,
            0,
            Math.sin(angulo) * 0.41
          ])
        ),
        pieza(esfera(0.09, 8, 6), '#8a5fa8', 0, 2.48, 0)
      ];
    }
  },
  mesita: {
    nombre: 'Mesa ratona',
    grupo: 'casa',
    variantes: 2,
    radio: 1,
    armar: variante => {
      const c = alternar(['#8a5596', '#a9682f'], variante);
      return [
        bloque(1.8, 0.14, 1, c, 0, 0.46, 0, 0.02),
        ...aLosLados(lado => aLosLados(q => bloque(0.13, 0.46, 0.13, c, lado * 0.78, 0, q * 0.4, 0.02))),
        bloque(1.56, 0.08, 0.76, c, 0, 0.14, 0, 0.02),
        ...enFila(4, 0.13, (x, i) =>
          bloque(
            0.1,
            0.24,
            0.3,
            alternar(['#c9655a', '#6f9fc9', '#d9b65a', '#7fae6a'], i),
            x - 0.3,
            0.22,
            0,
            0.01
          )
        ),
        pieza(cilindro(0.1, 0.08, 0.2, 12), BLANCO, 0.5, 0.7, 0.1),
        ...rosca(0.13, 0.06, '#e58fb5').map(p => ({
          ...p,
          forma: p.forma.clone().rotateX(-Math.PI / 2),
          lugar: [p.lugar![0] - 0.3, 0.66 + p.lugar![2], -p.lugar![1] - 0.05] as Trio
        })),
        bloque(0.44, 0.05, 0.32, '#e3dccb', -0.35, 0.6, 0.3, 0.01, [0, 0.3, 0])
      ];
    }
  },
  biblioteca: {
    nombre: 'Biblioteca',
    grupo: 'casa',
    variantes: 1,
    radio: 1,
    armar: () => [
      bloque(1.9, 2.5, 0.5, '#8a5630', 0, 0, 0, 0.05),
      ...[0.22, 0.96, 1.7].flatMap((y, k) => [
        pieza(caja(1.66, 0.6, 0.3), '#5e3a24', 0, y + 0.3, 0.13),
        ...enFila(7, 0.22, (x, i) =>
          i === (k * 3 + 2) % 7
            ? []
            : bloque(
                0.17,
                0.4 + ((i * 7 + k * 3) % 4) * 0.05,
                0.26,
                alternar(['#c9655a', '#6f9fc9', '#d9b65a', '#7fae6a', '#9a7cc4', '#e3dccb'], i * 2 + k),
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
    armar: variante => {
      const c = alternar(['#d58496', '#a9c7a0', '#b9a0d0'], variante);
      const zocalo = new THREE.Color(c).multiplyScalar(0.72);
      // el cuadro cuelga de un clavo, y nunca está derecho
      const ladeado = 0.09;
      return [
        pieza(caja(5, 3.4, 0.3), c, 0, 1.7, 0),
        pieza(caja(5.04, 0.28, 0.4), zocalo, 0, 0.14, 0.02),
        pieza(caja(5.04, 0.06, 0.36), zocalo, 0, 3.1, 0.01),
        ...ventana(-1.2, 1.95, 0.17, 1.4, 1.3, '#e3c25a'),
        pieza(caja(1.3, 0.95, 0.08), '#c28f4a', 1.35, 1.95, 0.19, [0, 0, ladeado]),
        pieza(caja(1.1, 0.75, 0.08), '#8fc6dc', 1.35, 1.95, 0.21, [0, 0, ladeado]),
        pieza(caja(1.1, 0.24, 0.05), '#4fae74', 1.375, 1.69, 0.24, [0, 0, ladeado]),
        pieza(cilindro(0.015, 0.015, 0.42, 6), NEGRO, 1.45, 1.96, 0.27, [0, 0, ladeado]),
        pieza(cono(0.1, 0.22, 3), '#c9433d', 1.54, 2.1, 0.27, [0, 0, -Math.PI / 2 + ladeado]),
        ...aLosLados(lado => rayita(0.56, 1.33 + lado * 0.24, 2.6, 0.17, [0, 0, lado * -0.55 + ladeado])),
        pieza(esfera(0.05, 8, 6), '#8f919e', 1.3, 2.75, 0.17)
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
      bloque(0.4, 1.25, 0.06, '#5e3a24', 0, 0.5, 0.22, 0.02),
      pieza(cilindro(0.12, 0.12, 0.04, 14), '#d9b65a', 0.04, 0.8, 0.27, [Math.PI / 2, 0, 0]),
      pieza(caja(0.03, 0.8, 0.02), '#d9b65a', 0.02, 1.2, 0.27)
    ]
  },
  planta: {
    nombre: 'Planta en maceta',
    grupo: 'casa',
    variantes: 3,
    radio: 0.5,
    armar: variante => [
      pieza(cilindro(0.34, 0.24, 0.5, 16), alternar(['#c9743f', '#8a5fa8', '#6f9fc9'], variante), 0, 0.25, 0),
      pieza(aro(0.33, 0.06, TAU, 18), alternar(['#d98a55', '#9d75ba', '#86b2d6'], variante), 0, 0.5, 0, [
        Math.PI / 2,
        0,
        0
      ]),
      ...enRonda(7, (a, i) =>
        pieza(
          esfera(1, 8, 6),
          i % 2 ? '#3f8a45' : '#6ba53c',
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
