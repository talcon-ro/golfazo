/* Formas simples con las que se arma lo demás de la bahía */

import * as THREE from 'three';

/** Forma de torno: un perfil [distancia al eje, altura] que da la vuelta */
export const torno = (perfil: [number, number][], gajos: number) =>
  new THREE.LatheGeometry(
    perfil.map(([x, y]) => new THREE.Vector2(x, y)),
    gajos
  );

export const esfera = (radio: number, gajos = 20) =>
  new THREE.SphereGeometry(radio, gajos, Math.round(gajos * 0.7));
