/* Pintados en el piso */
import * as THREE from 'three';
import { TAU } from '../../comun/numeros';
import type { Trio } from '../comun/piezas';
import { alternar, BLANCO, enFila, NEGRO, ovalo, pintura, rectangulo } from './piezas';
import type { Adorno } from './tipos';

const LINEA_DE_ALFOMBRA = '#5e3a44';

export const PISO: Record<string, Adorno> = {
  alfombra: {
    nombre: 'Alfombra',
    grupo: 'piso',
    variantes: 4,
    radio: 2.6,
    plano: true,
    armar: variante => {
      const vueltas = alternar(
        [
          ['#c8566a', '#8a4f9e', '#c98ad0', '#c8566a', '#5a9fc9', '#d9803f'],
          ['#5a7fa8', '#d9c08a', '#5a7fa8', '#c9655a', '#d9c08a', '#5a7fa8'],
          ['#4f9460', '#d9c08a', '#a55a20', '#4f9460', '#d9c08a', '#a55a20'],
          ['#7a5aa0', '#d58496', '#e3c25a', '#7a5aa0', '#d58496', '#e3c25a']
        ],
        variante
      );
      return [
        pintura(ovalo(2.44, 1.64), LINEA_DE_ALFOMBRA, 0, 40),
        ...vueltas.map((color, i) => pintura(ovalo(2.4 - i * 0.36, 1.6 - i * 0.25), color, 1 + i * 0.6, 36))
      ];
    }
  },
  senda: {
    nombre: 'Senda peatonal',
    grupo: 'piso',
    variantes: 1,
    radio: 2.4,
    plano: true,
    armar: () => enFila(6, 0.74, x => pintura(rectangulo(0.44, 1.9, x), BLANCO))
  },
  raya: {
    nombre: 'Líneas de calle',
    grupo: 'piso',
    variantes: 2,
    radio: 3,
    plano: true,
    armar: variante =>
      enFila(3, 2, x => pintura(rectangulo(0.22, 1.2, 0, x), alternar(['#d9b64a', BLANCO], variante)))
  },
  rayuela: {
    nombre: 'Rayuela',
    grupo: 'piso',
    variantes: 1,
    radio: 2.6,
    plano: true,
    armar: () =>
      [
        [0, 0],
        [0, 1],
        [-1, 2],
        [1, 2],
        [0, 3],
        [-1, 4],
        [1, 4],
        [0, 5]
      ].flatMap(([x, z], i) => [
        pintura(rectangulo(0.86, 0.86, x * 0.45, 2.2 - z * 0.88), BLANCO),
        pintura(
          rectangulo(0.7, 0.7, x * 0.45, 2.2 - z * 0.88),
          alternar(['#e689b2', '#e9cb66', '#7fdcc0', '#a083d6'], i),
          1
        )
      ])
  },
  granas: {
    nombre: 'Granas de colores',
    grupo: 'piso',
    variantes: 2,
    radio: 2,
    plano: true,
    armar: variante =>
      Array.from({ length: 16 }, (_, i) => {
        const a = i * 2.4 + variante;
        const r = Math.sqrt((i + 0.5) / 16) * 1.9;
        const forma = new THREE.Shape();
        const L = 0.17;
        const w = 0.06;
        forma.absarc(L, 0, w, -Math.PI / 2, Math.PI / 2, false);
        forma.absarc(-L, 0, w, Math.PI / 2, Math.PI * 1.5, false);
        const grana = pintura(
          forma,
          alternar(['#ffffff', '#e9cb66', '#4eb9e9', '#8dca79', '#997ed5'], i),
          0,
          6
        );
        return {
          ...grana,
          lugar: [Math.cos(a) * r, 0.014, Math.sin(a) * r] as Trio,
          giro: [0, i * 1.7, 0] as Trio
        };
      })
  },
  charco: {
    nombre: 'Charco verde',
    grupo: 'piso',
    variantes: 3,
    radio: 1.1,
    plano: true,
    armar: variante => {
      const [a, b] = alternar(
        [
          ['#a6cf3f', '#c9e27a'],
          ['#7ccbd6', '#c4e6ea'],
          ['#d98ab0', '#edbcd2']
        ],
        variante
      );
      const forma = new THREE.Shape();
      for (let i = 0; i <= 40; i++) {
        const f = (i / 40) * TAU;
        const r = 0.9 + 0.16 * Math.sin(f * 3 + 1) + 0.1 * Math.sin(f * 5);
        if (i) {
          forma.lineTo(Math.cos(f) * r, Math.sin(f) * r * 0.8);
        } else {
          forma.moveTo(r, 0);
        }
      }

      return [
        pintura(forma, a),
        { ...pintura(ovalo(0.3, 0.14), b, 1), lugar: [-0.3, 0.03, -0.25] },
        { ...pintura(ovalo(0.12, 0.08), b, 1), lugar: [0.15, 0.03, -0.36] }
      ];
    }
  },
  estrella: {
    nombre: 'Estrella pintada',
    grupo: 'piso',
    variantes: 4,
    radio: 1.1,
    plano: true,
    armar: variante => {
      const s = (k: number) => {
        const forma = new THREE.Shape();
        for (let i = 0; i < 10; i++) {
          const a = (i * TAU) / 10 + Math.PI / 2;
          const r = (i % 2 ? 0.45 : 1) * k;
          if (i) {
            forma.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          } else {
            forma.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          }
        }

        return forma;
      };

      return [
        pintura(s(1), BLANCO),
        pintura(s(0.78), alternar(['#e9cb66', '#e0797f', '#5ca8e7', '#a083d6'], variante), 1)
      ];
    }
  },
  flecha: {
    nombre: 'Flecha pintada',
    grupo: 'piso',
    variantes: 4,
    radio: 1.1,
    plano: true,
    armar: variante => {
      const forma = new THREE.Shape();
      [
        [0, 1],
        [0.62, 0.2],
        [0.24, 0.2],
        [0.24, -0.9],
        [-0.24, -0.9],
        [-0.24, 0.2],
        [-0.62, 0.2]
      ].forEach(([x, y], i) => (i ? forma.lineTo(x, y) : forma.moveTo(x, y)));
      return [pintura(forma, alternar([BLANCO, '#e9cb66', '#e0797f', '#5ca8e7'], variante))];
    }
  },
  mando: {
    nombre: 'Botón de reproductor',
    grupo: 'piso',
    variantes: 5,
    radio: 0.8,
    plano: true,
    armar: variante => {
      const c = '#7fb2cf';
      const tri = (x: number, d: 1 | -1) => {
        const forma = new THREE.Shape();
        forma.moveTo(x - 0.3 * d, -0.36);
        forma.lineTo(x + 0.34 * d, 0);
        forma.lineTo(x - 0.3 * d, 0.36);
        forma.closePath();
        return pintura(forma, c);
      };

      const pal = (x: number, w = 0.16) => pintura(rectangulo(w, 0.72, x), c);
      if (variante === 0) {
        return [tri(-0.42, 1), pal(0.22), pal(0.5)];
      }

      if (variante === 1) {
        return [tri(-0.32, 1), tri(0.3, 1), pal(0.7, 0.12)];
      }

      if (variante === 2) {
        return [tri(0.32, -1), tri(-0.3, -1), pal(-0.7, 0.12)];
      }

      if (variante === 3) {
        return [-0.26, 0, 0.26].map(z => pintura(rectangulo(0.95, 0.13, 0, z), c));
      }

      return [tri(0, 1)];
    }
  },
  damero: {
    nombre: 'Damero',
    grupo: 'piso',
    variantes: 3,
    radio: 1.6,
    plano: true,
    armar: variante =>
      Array.from({ length: 16 }, (_, i) =>
        pintura(
          rectangulo(0.55, 0.55, ((i % 4) - 1.5) * 0.55, ((i >> 2) - 1.5) * 0.55),
          (i + (i >> 2)) % 2 ? BLANCO : alternar([NEGRO, '#e689b2', '#5ca8e7'], variante)
        )
      )
  }
};
