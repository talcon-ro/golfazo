/* El hoyo de verdad que tiene la última O */
import * as THREE from 'three';
import { RADIO_HOYO } from './medidas';

export const HONDO_HOYO = 0.4;

/** Devuelve el material de la copa, que se pinta del color de la cancha */
export function ponerHoyo(letra: THREE.Object3D): THREE.MeshStandardMaterial {
  const tubo = new THREE.CylinderGeometry(RADIO_HOYO, RADIO_HOYO, HONDO_HOYO, 44, 1, true);
  tubo.translate(0, -HONDO_HOYO / 2, 0);
  // más oscuro hacia el fondo
  const sombra: number[] = [];
  const { position } = tubo.attributes;
  for (let i = 0; i < position.count; i++) {
    const luz = position.getY(i) > -0.01 ? 0.8 : 0.07;
    sombra.push(luz, luz, luz);
  }

  tubo.setAttribute('color', new THREE.Float32BufferAttribute(sombra, 3));
  const material = new THREE.MeshStandardMaterial({
    side: THREE.BackSide,
    roughness: 0.9,
    vertexColors: true
  });
  const copa = new THREE.Mesh(tubo, material);
  copa.receiveShadow = true;
  const fondo = new THREE.Mesh(
    new THREE.CircleGeometry(RADIO_HOYO, 40).rotateX(-Math.PI / 2).translate(0, -HONDO_HOYO, 0),
    new THREE.MeshBasicMaterial({ color: '#0d0718' })
  );
  const aro = new THREE.Mesh(
    new THREE.RingGeometry(RADIO_HOYO - 0.004, RADIO_HOYO + 0.024, 56)
      .rotateX(-Math.PI / 2)
      .translate(0, 0.004, 0),
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 })
  );
  aro.receiveShadow = true;
  letra.add(copa, fondo, aro);
  return material;
}
