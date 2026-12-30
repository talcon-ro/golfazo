/* Los trampolines devuelven la pelota con el mismo rumbo y casi la misma velocidad */

import { empujar, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { paso } from '../../src/fisica/paso';
import { suelo } from '../../src/mundo/suelo';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import '../comun/azar';

let saltos = 0;
let peor = 0;
let rMin = 9;
let rMax = 0;
const vys = new Set<string>();
for (const { m } of HOYOS) {
  for (const q of m.trampolines) {
    for (let k = 0; k < 8; k++) {
      for (const v of [3, 7, 12]) {
        const a = (k * Math.PI) / 4 + 0.2;
        const dx = Math.cos(a);
        const dz = Math.sin(a);
        const x = q.x - dx * 1.5;
        const z = q.z - dz * 1.5;
        const y = suelo(m, x, z);
        if (
          Number.isNaN(y) ||
          Math.abs(y - q.y) > 0.05 ||
          m.cajas.some(c => Math.hypot(c.x - x, c.z - z) < 1.6)
        ) {
          continue;
        }

        const b = nuevaBola({ x, y, z });
        const en = nuevoEntorno();
        empujar(b, dx * v, 0, dz * v);
        let antes = { x: 0, z: 0 };
        let sal = false;
        for (let i = 0; i < 400 && !sal; i++) {
          antes = { x: b.v.x, z: b.v.z };
          paso(m, b, en, e => {
            if (e.tipo === 'trampolin') {
              sal = true;
            }
          });
        }

        if (!sal) {
          continue;
        }

        saltos++;
        const va = Math.hypot(antes.x, antes.z);
        const vd = Math.hypot(b.v.x, b.v.z);
        const g = (Math.acos(Math.min(1, (antes.x * b.v.x + antes.z * b.v.z) / va / vd)) * 180) / Math.PI;
        peor = Math.max(peor, g);
        rMin = Math.min(rMin, vd / va);
        rMax = Math.max(rMax, vd / va);
        vys.add(b.v.y.toFixed(1));
      }
    }
  }
}

comprobar(
  saltos > 60 && peor < 2 && rMin > 0.95 && rMax < 1.15,
  `saltadores: ${saltos} saltos desde 8 direcciones y 3 velocidades. Desvío máximo ${peor.toFixed(2)}°, velocidad de salida entre ${rMin.toFixed(2)} y ${rMax.toFixed(2)} de la de entrada`
);
