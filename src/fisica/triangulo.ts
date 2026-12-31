/* El punto de un triángulo más cercano a otro punto */

/** El resultado de cercanoTri(): un solo objeto que se reusa, porque se llama miles de veces por segundo */
export const cerca = { x: 0, y: 0, z: 0 };
/** Deja en `cerca` el punto del triángulo más cercano a (px, py, pz). El triángulo son los nueve números de t que
    empiezan en i: las puntas a, b y c.
    Es la receta clásica de Christer Ericson (Real-Time Collision Detection, 5.1.5): se fija si el punto más cercano es
    una punta, está en un lado o cae adentro, en ese orden, para hacer la menor cantidad de cuentas */
export function cercanoTri(t: Float64Array, i: number, px: number, py: number, pz: number) {
  const ax = t[i];
  const ay = t[i + 1];
  const az = t[i + 2];
  const abx = t[i + 3] - ax;
  const aby = t[i + 4] - ay;
  const abz = t[i + 5] - az;
  const acx = t[i + 6] - ax;
  const acy = t[i + 7] - ay;
  const acz = t[i + 8] - az;
  // ¿la punta a?
  const apx = px - ax;
  const apy = py - ay;
  const apz = pz - az;
  const d1 = abx * apx + aby * apy + abz * apz;
  const d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) {
    cerca.x = ax;
    cerca.y = ay;
    cerca.z = az;
    return;
  }

  // ¿la punta b?
  const bpx = apx - abx;
  const bpy = apy - aby;
  const bpz = apz - abz;
  const d3 = abx * bpx + aby * bpy + abz * bpz;
  const d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) {
    cerca.x = ax + abx;
    cerca.y = ay + aby;
    cerca.z = az + abz;
    return;
  }

  // ¿el lado ab?
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) {
    const v = d1 / (d1 - d3);
    cerca.x = ax + abx * v;
    cerca.y = ay + aby * v;
    cerca.z = az + abz * v;
    return;
  }

  // ¿la punta c?
  const cpx = apx - acx;
  const cpy = apy - acy;
  const cpz = apz - acz;
  const d5 = abx * cpx + aby * cpy + abz * cpz;
  const d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) {
    cerca.x = ax + acx;
    cerca.y = ay + acy;
    cerca.z = az + acz;
    return;
  }

  // ¿el lado ac?
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) {
    const w = d2 / (d2 - d6);
    cerca.x = ax + acx * w;
    cerca.y = ay + acy * w;
    cerca.z = az + acz * w;
    return;
  }

  // ¿el lado bc?
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
    const w = (d4 - d3) / (d4 - d3 + d5 - d6);
    cerca.x = ax + abx + (acx - abx) * w;
    cerca.y = ay + aby + (acy - aby) * w;
    cerca.z = az + abz + (acz - abz) * w;
    return;
  }

  // adentro del triángulo
  const den = 1 / (va + vb + vc);
  const v = vb * den;
  const w = vc * den;
  cerca.x = ax + abx * v + acx * w;
  cerca.y = ay + aby * v + acy * w;
  cerca.z = az + abz * v + acz * w;
}
