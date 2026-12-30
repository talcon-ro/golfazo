/* Una pelota apoyada en cualquier punto de cualquier rampa tiene que irse para abajo y terminar en un piso
   plano, en el hoyo o afuera */

import { FISICA } from '../../src/configuracion/fisica';
import { empujar, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { paso } from '../../src/fisica/paso';
import { suelo } from '../../src/mundo/suelo';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { conTope, enPlena, recostada } from '../comun/rampas';
import '../comun/azar';

let puntos = 0;
let lentas = 0;
const mal: string[] = [];
for (const { n, m } of HOYOS) {
  for (let x = m.caja.x0; x < m.caja.x1; x += 0.61) {
    for (let z = m.caja.z0; z < m.caja.z1; z += 0.61) {
      const y = suelo(m, x, z);
      if (Number.isNaN(y) || !enPlena(m, x, z)) {
        continue;
      }

      if (m.cajas.some(c => Math.hypot(c.x - x, c.z - z) < Math.max(c.ancho, c.largo)) || m.moviles.length) {
        continue;
      }

      puntos++;
      const b = nuevaBola({ x, y, z });
      const en = nuevoEntorno();
      empujar(b, 0, 0, 0);
      let r = 'rueda';
      let t = 0;
      let a = 0;
      while (r === 'rueda' && t < 30) {
        r = paso(m, b, en);
        en.t += FISICA.PASO;
        t += FISICA.PASO;
        if (!a && Math.hypot(b.p.x - x, b.p.z - z) > 0.5) {
          a = t;
        }
      }

      if (
        r === 'rueda' ||
        (r === 'quieta' && enPlena(m, b.p.x, b.p.z) && !conTope(m, b.p.x, b.p.z) && !recostada(m, b.p))
      ) {
        mal.push(`${n} (${x.toFixed(1)}, ${z.toFixed(1)}) ${r}`);
      }

      if (!a || a > 3) {
        lentas++;
      }
    }
  }
}

comprobar(
  !mal.length,
  `rampas: ${puntos} puntos de apoyo, ${mal.length} pelotas frenadas en la pendiente${mal.length ? ': ' + mal.slice(0, 8).join('; ') : ''}`
);
console.log(`  tardan más de 3 s en moverse medio metro: ${lentas}`);
