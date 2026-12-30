import * as THREE from 'three';

export const azar = (s: number) => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;
export const giro = (a: number, b: number, t: number) =>
  a + (((((b - a + Math.PI) % TAU) + TAU) % TAU) - Math.PI) * t;

export interface Pieza {
  g: THREE.BufferGeometry;
  c: THREE.ColorRepresentation;
  p?: [number, number, number];
  r?: [number, number, number];
  s?: [number, number, number] | number;
}

/** Une piezas en una sola geometría con color por vértice. liso: conserva las normales redondeadas de cada pieza */
export function fundir(ps: Pieza[], liso = false): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const nor: number[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const c = new THREE.Color();
  const mn = new THREE.Matrix3();
  for (const p of ps) {
    const g = p.g.index ? p.g.toNonIndexed() : p.g;
    const a = g.attributes.position;
    const b = g.attributes.normal;
    const s = p.s ?? 1;
    m.compose(
      new THREE.Vector3(...(p.p ?? [0, 0, 0])),
      q.setFromEuler(e.set(...(p.r ?? [0, 0, 0]))),
      typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s)
    );
    c.set(p.c);
    mn.getNormalMatrix(m);
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      col.push(c.r, c.g, c.b);
      if (liso) {
        v.fromBufferAttribute(b, i).applyMatrix3(mn).normalize();
        nor.push(v.x, v.y, v.z);
      }
    }

    p.g.dispose();
  }

  const r = geo(pos, col);
  if (liso) {
    r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  }

  return r;
}

export function geo(pos: number[], col: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

export const caja = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
export const cil = (a: number, b: number, h: number, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
export const bola = (r: number, d = 1) => new THREE.IcosahedronGeometry(r, d);
export const cono = (r: number, h: number, n = 8) => new THREE.ConeGeometry(r, h, n);

export const matColor = (o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, ...o });

/** Color HDR: con k > 1 lo levanta el resplandor (bloom) */
export const brillo = (c: THREE.ColorRepresentation, k: number) => new THREE.Color(c).multiplyScalar(k);

/** Color lineal que, después del mapeo ACES, queda igual al pedido. Sirve para que el vacío tenga el color elegido */
export function sinACES(hex: string, exposicion: number): THREE.Color {
  const meta = new THREE.Color(hex);
  const A = [
    [0.59719, 0.35458, 0.04823],
    [0.076, 0.90834, 0.01566],
    [0.0284, 0.13383, 0.83777]
  ];
  const B = [
    [1.60475, -0.53108, -0.07367],
    [-0.10208, 1.10813, -0.00605],
    [-0.00327, -0.07276, 1.07602]
  ];
  const por = (M: number[][], v: number[]) => M.map(f => f[0] * v[0] + f[1] * v[1] + f[2] * v[2]);
  const aces = (v: number[]) =>
    por(
      B,
      por(
        A,
        v.map(x => (x * exposicion) / 0.6)
      ).map(x => (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.432951) + 0.238081))
    );
  const t = [meta.r, meta.g, meta.b].map(x => Math.max(0.002, Math.min(0.84, x)));
  let l = [...t];
  for (let i = 0; i < 60; i++) {
    const r = aces(l);
    l = l.map((x, k) => Math.max(1e-4, Math.min(1.1, x * Math.pow(t[k] / Math.max(1e-4, r[k]), 0.7))));
  }

  return new THREE.Color().setRGB(l[0], l[1], l[2], THREE.LinearSRGBColorSpace);
}

/** Libera geometrías y materiales de un grupo completo */
export function soltar(o: THREE.Object3D) {
  o.traverse(x => {
    const m = x as THREE.Mesh;
    m.geometry?.dispose();
    const l = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
    for (const k of l) {
      (k as THREE.MeshStandardMaterial).map?.dispose();
      k.dispose();
    }

    if ((x as THREE.InstancedMesh).isInstancedMesh) {
      (x as THREE.InstancedMesh).dispose();
    }
  });
  o.removeFromParent();
}
