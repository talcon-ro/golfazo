/* De la pantalla al mundo 3D, y al revés */
import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import { MEDIDAS } from '../../configuracion/medidas';
import type { Mundo } from '../../mundo/tipos';

/** Un punto de la pantalla, de -1 a 1 */
const enLente = (x: number, y: number) =>
  new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2);

/** Convierte un punto del mundo a píxeles; z > 1 = detrás de la cámara */
export function aPantalla(lente: THREE.Camera, { x, y, z }: V3): V3 {
  const v = new THREE.Vector3(x, y, z).project(lente);
  return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight, z: v.z };
}

/** Rayo que sale de un punto de la pantalla: origen y dirección */
export function rayo(lente: THREE.Camera, x: number, y: number): { o: V3; d: V3 } {
  const { x: u, y: v } = enLente(x, y);
  const o = lente.position;
  const d = new THREE.Vector3(u, v, 0.5).unproject(lente).sub(o).normalize();
  return { o: { x: o.x, y: o.y, z: o.z }, d: { x: d.x, y: d.y, z: d.z } };
}

/** Dónde corta el rayo a un plano horizontal */
function enPlano({ origin, direction }: THREE.Ray, alto: number, limitar = (k: number) => k) {
  const k = limitar((alto - origin.y) / Math.min(-0.02, direction.y));
  return { k, x: origin.x + direction.x * k, y: alto, z: origin.z + direction.z * k };
}

/** El triángulo del piso que toca primero, y a qué distancia (al cuadrado) */
function enPiso(linea: THREE.Ray, piso: ArrayLike<number>): { p: V3 | null; lejos: number } {
  const [a, b, c, toca] = Array.from({ length: 4 }, () => new THREE.Vector3());
  let lugar: V3 | null = null;
  let lejos = Infinity;
  for (let i = 0; i < piso.length; i += 9) {
    a.fromArray(piso as number[], i);
    b.fromArray(piso as number[], i + 3);
    c.fromArray(piso as number[], i + 6);
    if (linea.intersectTriangle(a, b, c, true, toca)) {
      const d = toca.distanceToSquared(linea.origin);
      if (d < lejos) {
        lejos = d;
        lugar = { x: toca.x, y: toca.y, z: toca.z };
      }
    }
  }

  return { p: lugar, lejos };
}

/** Punto del piso del hoyo bajo el cursor. Si apunta al vacío, el del plano a esa altura */
export function alPiso(lente: THREE.Camera, mundo: Mundo, x: number, y: number, alto: number): V3 {
  const puntero = new THREE.Raycaster();
  puntero.setFromCamera(enLente(x, y), lente);
  const { p: lugar, lejos } = enPiso(puntero.ray, mundo.piso);
  // la boca del hoyo no tiene piso
  for (const hoyo of mundo.hoyos) {
    const boca = enPlano(puntero.ray, hoyo.y);
    const adelante = boca.k > 0 && boca.k * boca.k < lejos;
    if (adelante && Math.hypot(boca.x - hoyo.x, boca.z - hoyo.z) < MEDIDAS.RADIO_HOYO + 0.05) {
      return { x: boca.x, y: boca.y, z: boca.z };
    }
  }

  if (lugar) {
    return lugar;
  }

  const vacio = enPlano(puntero.ray, alto, k => Math.min(80, Math.max(1, k)));
  return { x: vacio.x, y: vacio.y, z: vacio.z };
}
