/* Baldosas: bichos de bloque con cuernitos y la bandera de un hoyo en la cabeza */
import * as THREE from 'three';
import { TAU } from '../../../comun/numeros';
import { aLosLados, caja, cilindro, cono, fundir, trio, type Pieza } from '../../comun/piezas';
import { aro, BLANCO, esfera, redondeada } from './piezas';

export const BALDOSAS = {
  cubo: () => {
    const piezas: Pieza[] = [
      { forma: redondeada(0.66, 0.6, 0.58, 0.05), color: '#efeaf6', lugar: [0, 0.53, 0] }
    ];
    const C = ['#ffffff', '#dcd6e8', '#f3eefa', '#e6e0f0'];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const c = C[(i * 2 + j * 3 + ((i * j) % 2)) % 4];
        const u = (i - 1) * 0.185;
        const y = 0.34 + j * 0.185;
        for (const s of [-1, 1]) {
          piezas.push({
            forma: caja(0.03, 0.168, 0.168),
            color: C[(i + j * 2 + (s > 0 ? 1 : 0)) % 4],
            lugar: [s * 0.331, y, u]
          });
        }

        piezas.push({ forma: caja(0.185, 0.168, 0.03), color: c, lugar: [u * 1.07, y, -0.291] });
        if (!j || (i !== 1 && j === 2)) {
          piezas.push({
            forma: caja(0.185, 0.168, 0.03),
            color: c,
            lugar: [u * 1.07, y - (j ? 0 : 0.015), 0.284]
          });
        }
      }
    }

    return fundir(piezas, true);
  },

  labio: () =>
    fundir(
      [
        { forma: redondeada(0.77, 0.13, 0.69, 0.05), color: BLANCO, lugar: [0, 0.85, 0] },
        ...aLosLados(lado => [
          {
            forma: cono(0.075, 0.24, 12),
            color: BLANCO,
            lugar: trio(lado * 0.3, 1, 0.12),
            giro: trio(0.1, 0, -lado * 0.28)
          },
          {
            forma: aro(0.066, 0.02, TAU, 12, 5),
            color: '#e6e0f0',
            lugar: trio(lado * 0.277, 0.925, 0.113),
            giro: trio(Math.PI / 2, 0, 0)
          }
        ])
      ],
      true
    ),

  tapete: () =>
    fundir(
      [
        { forma: redondeada(0.58, 0.03, 0.5, 0.012, 1), color: BLANCO, lugar: [0, 0.912, 0] },
        ...[0, 1, 2].flatMap(i =>
          [0, 1].map(j => ({
            forma: caja(0.17, 0.012, 0.22),
            color: (i + j) % 2 ? '#e2e2ee' : BLANCO,
            lugar: trio((i - 1) * 0.185, 0.927, (j - 0.5) * 0.235)
          }))
        )
      ],
      true
    ),

  asta: () =>
    fundir(
      [
        { forma: cilindro(0.018, 0.018, 0.56, 7), color: BLANCO, lugar: [0, 0.28, 0] },
        { forma: esfera(0.032, 9, 7), color: BLANCO, lugar: [0, 0.57, 0] },
        {
          forma: aro(0.06, 0.016, TAU, 14, 5),
          color: '#2a2440',
          lugar: [0, 0.006, 0],
          giro: [Math.PI / 2, 0, 0]
        }
      ],
      true
    ),

  pano: () => {
    const forma = new THREE.Shape();
    forma.moveTo(0, 0);
    forma.lineTo(0.3, 0);
    forma.lineTo(0.235, 0.1);
    forma.lineTo(0.3, 0.2);
    forma.lineTo(0, 0.2);
    return fundir([
      {
        forma: new THREE.ExtrudeGeometry(forma, { depth: 0.02, bevelEnabled: false }),
        color: BLANCO,
        lugar: [0.012, 0.33, -0.01]
      }
    ]);
  }
};
