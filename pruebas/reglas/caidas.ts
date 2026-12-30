/* Caerse no suma golpes: cuenta el tiro y nada más, y la pelota vuelve a donde estaba */

import { CANCHAS } from '../../src/canchas/indice';
import { FISICA } from '../../src/configuracion/fisica';
import { golpear, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { paso } from '../../src/fisica/paso';
import { compilar } from '../../src/mundo/compilar';
import { Partida } from '../../src/partida/partida';
import type { Aviso } from '../../src/partida/tipos';
import { comprobar } from '../comun/comprobar';
import { jugadores } from '../comun/partida';
import '../comun/azar';

let n = 0;
const mal: string[] = [];
for (const [ic, c] of CANCHAS.entries()) {
  for (const h of c.hoyos.keys()) {
    const l: Aviso[] = [];
    const p = new Partida(
      { modo: 'casual', canchas: [{ i: ic, espejo: false }], turnos: false, jugadores: jugadores(1) },
      a => l.push(a),
      () => new Promise(() => {})
    );
    p.iniciarHoyo(0, h);
    p.empezar();
    const j = p.jugadores[0];
    const en = { ...j.bola.p };
    if (!p.mundo.costados.some(q => !q.pared)) {
      continue;
    }

    for (let k = 0; k < 40 && n < 400; k++) {
      p.iniciarHoyo(0, h);
      p.empezar();
      l.length = 0;
      p.disparar(j, Math.random() * 6.283, 0.5 + Math.random() * 0.5);
      let t = 0;
      for (
        ;
        t < 30 && !l.some(a => a.a === 'vuelve' || a.a === 'quieta' || a.a === 'embocada');
        t += FISICA.PASO
      ) {
        p.paso();
      }

      if (!l.some(a => a.a === 'vuelve')) {
        continue;
      }

      n++;
      if (j.golpes !== 1) {
        mal.push(`${c.id} ${h + 1}: quedó en ${j.golpes}`);
      }

      if (Math.hypot(j.bola.p.x - en.x, j.bola.p.z - en.z) > 0.5) {
        mal.push(`${c.id} ${h + 1}: volvió a otro lado`);
      }

      break;
    }
  }
}

comprobar(
  !mal.length && n > 12,
  `caídas: en ${n} hoyos la pelota se fue al vacío, volvió a donde estaba y quedó con 1 golpe, el del tiro${mal.length ? ': ' + mal.slice(0, 6).join('; ') : ''}`
);
// embocar vale aunque la pelota venga rebotando hace rato: antes, pasados los 16 s, la copa contaba como caída
let tarde = 0;
const m = compilar(CANCHAS[0].hoyos[0]);
const q = m.hoyos[0];
for (const t of [1, 15, 17, 31, 33, 47]) {
  const b = nuevaBola({ x: q.x, y: q.y, z: q.z + 0.9 });
  const e = nuevoEntorno(0);
  golpear(b, 0, -1, 0.25, {});
  b.t = t;
  let r = 'rueda';
  for (let k = 0; r === 'rueda' && k < 2400; k++) {
    r = paso(m, b, e);
  }

  if (r === 'hoyo') {
    tarde++;
  }
}

comprobar(
  tarde === 6,
  `caídas: la copa cuenta a cualquier altura del tiro (${tarde} de 6 tiros de 1 a 47 s)`
);
