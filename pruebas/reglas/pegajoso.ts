/* Con Sticky Walls (y hielo la mitad de las veces) ningún bot se queda yendo y viniendo en un rincón */

import { ERROR, normal, planear } from '../../src/bots/planear';
import type { V3 } from '../../src/comun/tipos';
import { nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { acomodar } from '../../src/fisica/lugares';
import { simular } from '../../src/fisica/simular';
import { distNav } from '../../src/mundo/navegar';
import { suelo } from '../../src/mundo/suelo';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import '../comun/azar';

let n = 0;
let suma = 0;
let peor = 0;
const mal: string[] = [];
for (const [i, { n: nombre, m }] of HOYOS.entries()) {
  for (let v = 0; v < 2; v++) {
    let x = 0;
    let z = 0;
    let y = NaN;
    do {
      x = m.caja.x0 + Math.random() * (m.caja.x1 - m.caja.x0);
      z = m.caja.z0 + Math.random() * (m.caja.z1 - m.caja.z0);
      y = suelo(m, x, z);
    } while (Number.isNaN(y) || !(distNav(m.nav, x, z) < Infinity));

    let bola = nuevaBola({ x, y, z });
    let k = 0;
    let listo = false;
    acomodar(m, bola);
    const visto: V3[] = [];
    while (k < 22 && !listo) {
      const entorno = nuevoEntorno(Math.random() * 16);
      entorno.moco = true;
      entorno.hielo = (i + v) % 2 > 0;
      const q = planear(m, bola, {}, entorno, ERROR, visto);
      const a = q.angulo + normal() * ERROR.angulo;
      const r = simular(
        m,
        bola,
        Math.cos(a),
        -Math.sin(a),
        Math.max(0.03, Math.min(1, q.fuerza * (1 + normal() * ERROR.fuerza))),
        {},
        entorno
      );
      visto.push({ ...bola.p });
      k++;
      if (r.fin === 'hoyo') {
        listo = true;
      } else if (r.fin !== 'caida') {
        bola = r.b;
      }
    }

    n++;
    suma += k;
    peor = Math.max(peor, k);
    if (!listo) {
      mal.push(`${nombre} desde ${x.toFixed(1)}, ${z.toFixed(1)}`);
    }
  }
}

comprobar(
  !mal.length,
  `pegajoso: los bots terminan ${n - mal.length} de ${n} desde cualquier lugar, con ${(suma / n).toFixed(1)} tiros de media y ${peor} como mucho${mal.length ? ': ' + mal.join('; ') : ''}`
);
