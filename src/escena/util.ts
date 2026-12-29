import * as THREE from 'three';

export const azar = (s: number) => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;
export const giro = (a: number, b: number, t: number) => a + (((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI) * t;

export interface Pieza { g: THREE.BufferGeometry; c: THREE.ColorRepresentation; p?: [number, number, number]; r?: [number, number, number]; s?: [number, number, number] | number }

/** Une piezas en una sola geometría facetada con color por vértice: un personaje entero son pocas llamadas de dibujo */
export function fundir(ps: Pieza[]): THREE.BufferGeometry {
  const pos: number[] = [], col: number[] = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), c = new THREE.Color();
  for (const p of ps) {
    const g = p.g.index ? p.g.toNonIndexed() : p.g, a = g.attributes.position;
    const s = p.s ?? 1; m.compose(new THREE.Vector3(...(p.p ?? [0, 0, 0])), q.setFromEuler(e.set(...(p.r ?? [0, 0, 0]))), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)); c.set(p.c);
    for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
    p.g.dispose();
  }
  return geo(pos, col);
}
export function geo(pos: number[], col: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
export const caja = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
export const cil = (a: number, b: number, h: number, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
export const bola = (r: number, d = 1) => new THREE.IcosahedronGeometry(r, d);
export const cono = (r: number, h: number, n = 8) => new THREE.ConeGeometry(r, h, n);

export const matColor = () => new THREE.MeshLambertMaterial({ vertexColors: true });

/** Libera geometrías y materiales de un grupo completo */
export function soltar(o: THREE.Object3D) {
  o.traverse(x => { const m = x as THREE.Mesh; m.geometry?.dispose(); const l = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []; for (const k of l) { (k as THREE.MeshLambertMaterial).map?.dispose(); k.dispose(); } if ((x as THREE.InstancedMesh).isInstancedMesh) (x as THREE.InstancedMesh).dispose(); });
  o.removeFromParent();
}
