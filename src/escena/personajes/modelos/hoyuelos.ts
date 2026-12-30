/* Hoyuelos: pelotas de golf con brazos y piernas */
import * as THREE from 'three';
import { TAU } from '../../../comun/numeros';
import { fundir } from '../../comun/piezas';
import { aro, BLANCO, esfera, redondeada, tramos } from './piezas';

export const HOYUELOS = {
  golf: () => new THREE.SphereGeometry(0.37, tramos(26, 14), tramos(18, 10)).translate(0, 0.59, 0),

  visera: () =>
    fundir(
      [
        {
          forma: new THREE.CylinderGeometry(0.335, 0.36, 0.1, 26, 1, true),
          color: BLANCO,
          lugar: [0, 0.77, 0]
        },
        {
          forma: aro(0.336, 0.016, TAU, 26, 5),
          color: '#e4dff0',
          lugar: [0, 0.82, 0],
          giro: [Math.PI / 2, 0, 0]
        },
        { forma: esfera(0.27, 18, 5), color: '#f2eefa', lugar: [0, 0.735, 0.33], escala: [1, 0.085, 0.8] },
        { forma: redondeada(0.1, 0.07, 0.02, 0.01, 1), color: '#ffd23f', lugar: [0, 0.775, 0.358] }
      ],
      true
    )
};
