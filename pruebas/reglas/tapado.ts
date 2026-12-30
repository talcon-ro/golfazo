/* Un bumper justo en el hoyo: los bots lo rompen y embocan */

import { ERROR, normal, planear } from '../../src/bots/planear';
import { VIDAS_DEL_BUMPER } from '../../src/configuracion/reglas';
import { nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { simular } from '../../src/fisica/simular';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import '../comun/azar';

let n = 0;
let ok = 0;
let g = 0;
const mal: string[] = [];
for (const [i, { n: nombre, m }] of HOYOS.entries()) {
  if (i % 3) {
    continue;
  }

  const h = m.hoyos[0];
  const entorno = nuevoEntorno();
  entorno.puestos = [
    {
      id: 1,
      tipo: 'bumper',
      p: { x: h.x + (Math.random() - 0.5) * 0.4, y: h.y, z: h.z + (Math.random() - 0.5) * 0.4 },
      golpes: 0,
      de: 0
    } as never
  ];
  let bola = nuevaBola(m.salida);
  let k = 0;
  let listo = false;
  n++;
  while (k < 22 && !listo) {
    const q = planear(m, bola, {}, entorno);
    const a = q.angulo + normal() * ERROR.angulo;
    const r = simular(
      m,
      bola,
      Math.cos(a),
      -Math.sin(a),
      Math.max(0.04, Math.min(1, q.fuerza)),
      {},
      entorno,
      evento => {
        if (
          evento.tipo === 'puesto' &&
          entorno.puestos.length &&
          ++entorno.puestos[0].golpes >= VIDAS_DEL_BUMPER
        ) {
          entorno.puestos = [];
        }
      }
    );
    k++;
    if (r.fin === 'hoyo') {
      listo = true;
    } else if (r.fin !== 'caida') {
      bola = r.b;
    }
  }

  if (listo) {
    ok++;
    g += k;
  } else {
    mal.push(`${nombre} (bumper con ${entorno.puestos[0]?.golpes ?? 'fuera'})`);
  }
}

comprobar(
  ok >= n - 1,
  `tapado: con un bumper encima del hoyo, los bots terminan ${ok} de ${n}, con ${(g / ok).toFixed(1)} tiros de media${mal.length ? ' | no: ' + mal.join('; ') : ''}`
);
