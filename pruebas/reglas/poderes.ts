/* Reglas sueltas de los poderes: hasta cuándo se pueden usar, a quién alcanzan y cuánto empujan */

import { MEDIDAS } from '../../src/configuracion/medidas';
import { IDS, PODERES, type IdPoder } from '../../src/configuracion/poderes';
import { golpesSinTiempo, VIDAS_DEL_BUMPER } from '../../src/configuracion/reglas';
import { suelo } from '../../src/mundo/suelo';
import { motivoNoLugar } from '../../src/partida/lugares';
import { balanceo, tresMiras } from '../../src/partida/mira';
import { motivoNoUsar, usarPoder } from '../../src/partida/poderes';
import { comprobar } from '../comun/comprobar';
import { correr, partidaNueva } from '../comun/partida';
import '../comun/azar';

{
  const { p, l } = partidaNueva(1);
  const j = p.jugadores[0];
  j.reloj = 1e6;
  let n = 0;
  for (let i = 0; i < 40; i++) {
    while (!p.puede(j)) {
      p.paso();
    }

    p.disparar(j, i % 2 ? Math.PI : 0, 0.04);
    n++;
  }

  correr(p, 3);
  comprobar(
    j.golpes === n && j.fase !== 'listo' && !l.some(aviso => aviso.a === 'limite'),
    `sin máximo de golpes: ${n} tiros seguidos y el hoyo sigue abierto`
  );
}

{
  const { p } = partidaNueva(1);
  const j = p.jugadores[0];
  j.golpes = 7;
  j.reloj = 0.01;
  correr(p, 0.1);
  comprobar(
    j.fase === 'listo' && j.golpes === golpesSinTiempo(7, p.mundo.par) && j.golpes === 9,
    `reloj agotado con 7 golpes: anota ${j.golpes}`
  );
}

for (const turnos of [false, true]) {
  const mal: string[] = [];
  const libres: string[] = [];
  const no: string[] = [];
  for (const id of IDS) {
    const { p } = partidaNueva(3, { turnos });
    const [a, b, c] = p.jugadores;
    for (const j of [a, b, c]) {
      j.salio = true;
    }

    a.fase = 'listo';
    a.embocada = true;
    a.golpes = 2;
    a.poderes = [id];
    b.poderes = ['magnet'];
    if (turnos) {
      p.turno = b;
    }

    const mundo = p.mundo;
    const q = { x: 0, y: 0, z: 0 };
    if (PODERES[id].pide === 'punto') {
      let k = 0;
      do {
        q.x = mundo.caja.x0 + Math.random() * (mundo.caja.x1 - mundo.caja.x0);
        q.z = mundo.caja.z0 + Math.random() * (mundo.caja.z1 - mundo.caja.z0);
      } while (motivoNoLugar(p, a, id, q.x, q.z) && k++ < 4000);
    }

    const ok = usarPoder(p, a, 0, { p: q, dir: 1, otro: b });
    const personal = PODERES[id].clase === 'personal' || id === 'swap';
    if (ok === personal) {
      mal.push(id + (ok ? ' se pudo' : ' no se pudo: ' + motivoNoUsar(p, a, id)));
    }

    (ok ? libres : no).push(id);
    const entorno = p.entorno;
    const efecto: Partial<Record<IdPoder, boolean>> = {
      steal: a.poderes[0] === 'magnet' && !b.poderes.length,
      unlova: a.quedaUnlovaball > 0,
      gas: b.quedaGas > 0 && c.quedaGas > 0,
      bumper: entorno.puestos.length === 1,
      negro: entorno.puestos.length === 1,
      tornado: entorno.tornados.length === 1,
      wind: entorno.rafagas.length === 1,
      walls: entorno.moco,
      ice: entorno.hielo
    };
    if (
      ok &&
      !(
        efecto[id] ??
        ((b.proximoTiro as Record<string, boolean>)[id] &&
          (c.proximoTiro as Record<string, boolean>)[id] &&
          !(a.proximoTiro as Record<string, boolean>)[id])
      )
    ) {
      mal.push(id + ' sin efecto');
    }
  }

  comprobar(
    !mal.length,
    `después de embocar (${turnos ? 'por turnos' : 'todos a la vez'}) se usan ${libres.length}: ${libres.join(', ')}. Para el próximo hoyo: ${no.join(', ')}${mal.length ? ' | MAL: ' + mal.join('; ') : ''}`
  );
}

{
  // Unlovaball: a qué distancia empuja a una pelota quieta y cuánto la corre
  let lejos = 0;
  let corre0 = 0;
  for (let d = 1; d < 6; d += 0.1) {
    const { p } = partidaNueva(2);
    const [a, b] = p.jugadores;
    const s = p.mundo.salida;
    const h = p.mundo.hoyos[0];
    const l = Math.hypot(h.x - s.x, h.z - s.z);
    const ux = (h.x - s.x) / l;
    const uz = (h.z - s.z) / l;
    a.salio = b.salio = true;
    const y = suelo(p.mundo, s.x + ux * d, s.z + uz * d);
    if (Number.isNaN(y)) {
      continue;
    }

    Object.assign(b.bola.p, { x: s.x + ux * d, y: y + MEDIDAS.RADIO_PELOTA, z: s.z + uz * d });
    a.poderes = ['unlova'];
    usarPoder(p, a, 0);
    correr(p, 4);
    const q = Math.hypot(b.bola.p.x - s.x, b.bola.p.z - s.z) - d;
    if (q > 0.2) {
      lejos = d;
      corre0 = Math.max(corre0, q);
    }
  }

  comprobar(
    lejos >= 3 && corre0 > 4,
    `Unlovaball: empuja pelotas quietas hasta a ${lejos.toFixed(1)} y las aleja hasta ${corre0.toFixed(1)}`
  );
}

{
  // bumpers puestos: tres choques y se rompen
  const { p, l } = partidaNueva(2);
  const [a, b] = p.jugadores;
  const s = p.mundo.salida;
  a.salio = b.salio = true;
  a.reloj = b.reloj = 1e6;
  let q = { x: 0, y: 0, z: 0 };
  do {
    const d = 3 + Math.random() * 3;
    const g = Math.random() * 6.3;
    q = { x: s.x + Math.cos(g) * d, y: 0, z: s.z + Math.sin(g) * d };
  } while (motivoNoLugar(p, a, 'bumper', q.x, q.z));

  a.poderes = ['bumper'];
  usarPoder(p, a, 0, { p: q });
  const vidas: number[] = [];
  let n = 0;
  while (p.entorno.puestos.length && n++ < 12) {
    Object.assign(b.bola.p, { x: s.x, y: s.y + MEDIDAS.RADIO_PELOTA, z: s.z });
    b.fase = 'apunta';
    p.disparar(b, Math.atan2(-(q.z - s.z), q.x - s.x), 0.5);
    const g0 = p.entorno.puestos[0].golpes;
    for (let i = 0; i < 1200 && p.entorno.puestos[0]?.golpes === g0; i++) {
      p.paso();
    }

    vidas.push(p.entorno.puestos.length ? VIDAS_DEL_BUMPER - p.entorno.puestos[0].golpes : 0);
    b.bola.v = { x: 0, y: 0, z: 0 };
  }

  comprobar(
    vidas.join() === '2,1,0' && l.some(aviso => aviso.a === 'rompe'),
    `bumper puesto: vidas después de cada choque ${vidas.join(', ')}`
  );
}

{
  // One Too Many: tres miras que no van juntas
  const T = Array.from({ length: 4000 }, (_, i) => tresMiras(i * 0.01));
  const med = (k: number) => T.reduce((a, t) => a + t[k], 0) / T.length;
  const m = [0, 1, 2].map(med);
  const sd = m.map((media, k) => Math.sqrt(T.reduce((a, t) => a + (t[k] - media) ** 2, 0) / T.length));
  const cor = (i: number, j: number) =>
    T.reduce((a, t) => a + (t[i] - m[i]) * (t[j] - m[j]), 0) / T.length / sd[i] / sd[j];
  const c = [cor(0, 1), cor(0, 2), cor(1, 2)];
  comprobar(
    c.every(x => Math.abs(x) < 0.3) && sd.every(x => x > 0.08),
    `One Too Many: correlación entre miras ${c.map(x => x.toFixed(2)).join(', ')}; amplitud ${sd.map(x => ((x * 180) / Math.PI).toFixed(0) + '°').join(', ')}`
  );
}

{
  // la mira: un solo vaivén parejo, sin temblor
  for (const f of [0.1, 0.5, 1]) {
    let giros = 0;
    let ant = 0;
    let max = 0;
    let min = 0;
    let suma = 0;
    const n = 60000;
    for (let i = 0; i < n; i++) {
      const o = balanceo(i * 0.001, f);
      const d = Math.sign(balanceo((i + 1) * 0.001, f) - o);
      if (ant && d !== ant) {
        giros++;
      }

      ant = d;
      max = Math.max(max, o);
      min = Math.min(min, o);
      suma += o;
    }

    comprobar(
      giros < 60 && Math.abs(max + min) < 0.002 && Math.abs(suma / n) < 0.003,
      `mira con fuerza ${f}: ${(giros / 60).toFixed(2)} cambios de lado por segundo, de ${((min * 180) / Math.PI).toFixed(1)}° a ${((max * 180) / Math.PI).toFixed(1)}°`
    );
  }
}
