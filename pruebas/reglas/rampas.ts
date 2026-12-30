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

      if (
        m.cajas.some(caja => Math.hypot(caja.x - x, caja.z - z) < Math.max(caja.ancho, caja.largo)) ||
        m.moviles.length
      ) {
        continue;
      }

      puntos++;
      const bola = nuevaBola({ x, y, z });
      const entorno = nuevoEntorno();
      empujar(bola, 0, 0, 0);
      let r = 'rueda';
      let t = 0;
      let a = 0;
      while (r === 'rueda' && t < 30) {
        r = paso(m, bola, entorno);
        entorno.t += FISICA.PASO;
        t += FISICA.PASO;
        if (!a && Math.hypot(bola.p.x - x, bola.p.z - z) > 0.5) {
          a = t;
        }
      }

      if (
        r === 'rueda' ||
        (r === 'quieta' &&
          enPlena(m, bola.p.x, bola.p.z) &&
          !conTope(m, bola.p.x, bola.p.z) &&
          !recostada(m, bola.p))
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
