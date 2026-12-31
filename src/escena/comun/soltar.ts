/* Libera la memoria de la placa de video de lo que ya no se ve */

import type * as THREE from 'three';

/** Saca un grupo de la escena y libera sus geometrías y materiales */
export function soltar(grupo: THREE.Object3D) {
  grupo.traverse(objeto => {
    const malla = objeto as THREE.InstancedMesh;
    malla.geometry?.dispose();
    for (const material of [malla.material ?? []].flat()) {
      (material as THREE.MeshStandardMaterial).map?.dispose();
      material.dispose();
    }

    if (malla.isInstancedMesh) {
      malla.dispose();
    }
  });
  grupo.removeFromParent();
}
