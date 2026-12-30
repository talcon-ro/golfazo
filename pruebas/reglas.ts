import { ERROR, normal, planear } from '../src/bots/planear';
import { CANCHAS } from '../src/canchas/indice';
import type { DatosHoyo } from '../src/canchas/tipos';
import type { V3 } from '../src/comun/tipos';
import { F } from '../src/configuracion/fisica';
import { M } from '../src/configuracion/medidas';
import { IDS, PODERES, type IdPoder } from '../src/configuracion/poderes';
import { sinTiempo, T_TRABA, VIDAS } from '../src/configuracion/reglas';
import { copiaBola, empujar, golpear, nuevaBola } from '../src/fisica/bola';
import { enChorro, nuevoEntorno } from '../src/fisica/entorno';
import { entradas } from '../src/fisica/entradas';
import { acomodar, barrido, laEmpujan } from '../src/fisica/lugares';
import { paso } from '../src/fisica/paso';
import { laLleva, simular } from '../src/fisica/simular';
import { aDatos } from '../src/mapas/aDatos';
import type { Pieza } from '../src/mapas/tipos';
import { compilar } from '../src/mundo/compilar';
import { enCaja } from '../src/mundo/geometria';
import { enImpulso } from '../src/mundo/impulsos';
import { distNav } from '../src/mundo/navegar';
import { cruzar, giroPaso } from '../src/mundo/pasos';
import { copaCerca, suelo } from '../src/mundo/suelo';
import type { Mundo } from '../src/mundo/tipos';
import { empacarAviso, recibirAviso } from '../src/partida/enRed';
import { apuntarLugar, motivoNoLugar } from '../src/partida/lugares';
import { balanceo, tresMiras } from '../src/partida/mira';
import { ajustarTamano } from '../src/partida/movimiento';
import { Partida } from '../src/partida/partida';
import { aplicarPoder, motivoNoUsar, usarPoder } from '../src/partida/poderes';
import type { Aviso, AvisoRed, Ficha, Jugador } from '../src/partida/tipos';
import './azar';

const caso = process.argv[2] || 'todos';
const va = (k: string) => caso === 'todos' || caso === k;
const ver = (ok: boolean, t: string) => {
  console.log(`${ok ? '✓' : '✗'} ${t}`);
  if (!ok) {
    process.exitCode = 1;
  }
};
const todos = CANCHAS.flatMap(c => c.hoyos.map((d, i) => ({ n: `${c.id} ${i + 1}`, m: compilar(d) })));
/** Está en plena pendiente: baja de un lado, sube del otro y todavía le queda rampa por delante */
const enPlena = (m: Mundo, x: number, z: number) => {
  const y = suelo(m, x, z);
  const D = 0.12;
  const gx = (suelo(m, x + D, z) - suelo(m, x - D, z)) / 2 / D;
  const gz = (suelo(m, x, z + D) - suelo(m, x, z - D)) / 2 / D;
  const g = Math.hypot(gx, gz);
  if (!(g > 0.02 && g < 2)) {
    return false;
  }

  const ux = -gx / g;
  const uz = -gz / g;
  return (
    suelo(m, x + ux * 0.25, z + uz * 0.25) < y - g * 0.2 &&
    suelo(m, x - ux * 0.12, z - uz * 0.12) > y + g * 0.03
  );
}; // el filo de arriba no cuenta: ahí todavía es piso plano
/** Al pie de la rampa hay una pared: ahí sí puede quedarse apoyada */
const conTope = (m: Mundo, x: number, z: number) => {
  const D = 0.12;
  const gx = suelo(m, x + D, z) - suelo(m, x - D, z);
  const gz = suelo(m, x, z + D) - suelo(m, x, z - D);
  const g = Math.hypot(gx, gz) || 1;
  const ux = -gx / g;
  const uz = -gz / g;
  return [-0.4, 0, 0.4].some(l => {
    const y = suelo(m, x + ux * 0.65 - uz * l, z + uz * 0.65 + ux * l);
    return y !== y;
  });
};
/** Quedó recostada contra algo que la ataja: la punta de un bloque, un bumper o el eje de un aspa */
const recostada = (m: Mundo, p: V3) =>
  m.cajas.some(c => {
    const [u, w] = enCaja(c, p.x, p.z);
    return Math.hypot(Math.max(0, Math.abs(u) - c.w / 2), Math.max(0, Math.abs(w) - c.d / 2)) < M.RB + 0.03;
  }) ||
  m.bumpers.some(q => Math.hypot(q.x - p.x, q.z - p.z) < M.R_BUMPER + M.RB + 0.03) ||
  m.aspas.some(q => Math.hypot(q.x - p.x, q.z - p.z) < q.largo + M.RB);
if (va('rampas')) {
  // una pelota apoyada en cualquier punto de cualquier rampa tiene que irse para abajo y terminar en un piso plano, en el hoyo o afuera
  let puntos = 0;
  let lentas = 0;
  const mal: string[] = [];
  for (const { n, m } of todos) {
    for (let x = m.caja.x0; x < m.caja.x1; x += 0.61) {
      for (let z = m.caja.z0; z < m.caja.z1; z += 0.61) {
        const y = suelo(m, x, z);
        if (y !== y || !enPlena(m, x, z)) {
          continue;
        }

        if (m.cajas.some(c => Math.hypot(c.x - x, c.z - z) < Math.max(c.w, c.d)) || m.moviles.length) {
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
          en.t += F.DT;
          t += F.DT;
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

  ver(
    !mal.length,
    `rampas: ${puntos} puntos de apoyo, ${mal.length} pelotas frenadas en la pendiente${mal.length ? ': ' + mal.slice(0, 8).join('; ') : ''}`
  );
  console.log(`  tardan más de 3 s en moverse medio metro: ${lentas}`);
}
if (va('saltadores')) {
  let saltos = 0;
  let peor = 0;
  let rMin = 9;
  let rMax = 0;
  const vys = new Set<string>();
  for (const { m } of todos) {
    for (const q of m.trampolines) {
      for (let k = 0; k < 8; k++) {
        for (const v of [3, 7, 12]) {
          const a = (k * Math.PI) / 4 + 0.2;
          const dx = Math.cos(a);
          const dz = Math.sin(a);
          const x = q.x - dx * 1.5;
          const z = q.z - dz * 1.5;
          const y = suelo(m, x, z);
          if (y !== y || Math.abs(y - q.y) > 0.05 || m.cajas.some(c => Math.hypot(c.x - x, c.z - z) < 1.6)) {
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

  ver(
    saltos > 60 && peor < 2 && rMin > 0.95 && rMax < 1.15,
    `saltadores: ${saltos} saltos desde 8 direcciones y 3 velocidades. Desvío máximo ${peor.toFixed(2)}°, velocidad de salida entre ${rMin.toFixed(2)} y ${rMax.toFixed(2)} de la de entrada`
  );
}
const H = (n: number, tipo: Ficha['tipo'] = 'humano'): Ficha[] =>
  Array.from({ length: n }, (_, i) => ({ nombre: 'J' + i, color: i, tipo }));
const nueva = (n: number, op: { turnos?: boolean; c?: number; h?: number } = {}) => {
  const l: Aviso[] = [];
  const p = new Partida(
    { modo: 'casual', canchas: [{ i: op.c ?? 0, espejo: false }], jugadores: H(n), turnos: !!op.turnos },
    a => l.push(a),
    () => new Promise(() => {})
  );
  p.iniciarHoyo(0, op.h ?? 0);
  p.empezar();
  return { p, l };
};
const corre = (p: Partida, s: number) => {
  for (let i = 0; i < s / F.DT; i++) {
    p.paso();
  }
};
if (va('viento')) {
  // Wind es un chorro fino, del ancho de una hélice, que llega hasta el final del mapa: se lleva a las quietas que toca, también en la salida, hasta que algo las ataja, y no mueve a las de al lado
  let n = 0;
  let afuera = 0;
  let aspas = 0;
  let mov = 0;
  let cae = 0;
  let media = 0;
  let peor = 0;
  const mal: string[] = [];
  for (let c = 0; c < CANCHAS.length; c++) {
    for (let h = 0; h < CANCHAS[c].hoyos.length; h++) {
      for (let k = 0; k < 4; k++) {
        const { p, l } = nueva(4, { c, h, turnos: k === 3 });
        const m = p.m;
        const en0 = p.en;
        const dir = (k * Math.PI) / 2 + 0.35 + h;
        p.en = nuevoEntorno();
        p.jug.forEach((j, i) => {
          if (!i) {
            return;
          }

          let q = { x: 0, z: 0 };
          let y = NaN;
          do {
            q = {
              x: m.caja.x0 + Math.random() * (m.caja.x1 - m.caja.x0),
              z: m.caja.z0 + Math.random() * (m.caja.z1 - m.caja.z0)
            };
            y = suelo(m, q.x, q.z);
          } while (y !== y || !(distNav(m.nav, q.x, q.z) < Infinity));

          j.salio = true;
          Object.assign(j.bola.p, { x: q.x, y: y + M.RB, z: q.z });
          acomodar(m, j.bola);
        });
        p.en = en0;
        const donde = `${CANCHAS[c].id} ${h + 1}`;
        const antes = p.jug.map(j => ({ ...j.bola.p }));
        p.turno = p.cfg.turnos ? p.jug[0] : null;
        p.jug[0].poderes = ['wind'];
        const o = antes[k];
        usarPoder(p, p.jug[0], 0, {
          dir,
          p: { x: o.x - Math.cos(dir) * 2, y: o.y, z: o.z + Math.sin(dir) * 2 }
        });
        if (!p.en.rafagas.length) {
          mal.push(`${donde}: no sopla`);
          continue;
        }

        const toca = antes.map(q => enChorro(p.en.rafagas[0], q));
        const T = [0, 0, 0, 0];
        if (!toca[k]) {
          mal.push(`${donde}: no llega a la pelota elegida`);
        }

        for (let t = 0; t < 27; t += F.DT) {
          p.paso();
          p.jug.forEach((j, i) => {
            if (j.fase === 'rueda') {
              T[i] = t;
            }
          });
        }

        p.jug.forEach((j, i) => {
          const cayo = l.some(a => a.a === 'caida' && a.j === j);
          const d = Math.hypot(j.bola.p.x - antes[i].x, j.bola.p.z - antes[i].z);
          if (l.some(a => a.a === 'empuje' && a.j === j && a.por === 'aspa')) {
            aspas++;
            return;
          }

          if (!toca[i]) {
            afuera++;
            if (d > 0.01 || cayo) {
              mal.push(`${donde}: movió una que estaba afuera del chorro`);
            }

            return;
          }

          n++;
          media += T[i];
          peor = Math.max(peor, T[i]);
          if (cayo) {
            cae++;
          }

          if (d > 0.3 || cayo) {
            mov++;
          }

          if (j.golpes > (j.embocada ? 1 + copaCerca(m, j.bola.p).suma : 0)) {
            mal.push(`${donde}: le sumó ${j.golpes} golpes`);
          }

          if (j.fase === 'rueda' && T[i] > 26) {
            mal.push(`${donde}: sigue rodando a los 27 s`);
          }

          if (
            j.fase === 'apunta' &&
            !j.soplos &&
            enChorro(p.en.rafagas[0], j.bola.p) &&
            laLleva(m, j.bola, p.en)
          ) {
            mal.push(`${donde}: quedó una sin mover en ${j.bola.p.x.toFixed(1)}, ${j.bola.p.z.toFixed(1)}`);
          }
        });
        corre(p, 4);
        if (p.en.rafagas.length) {
          mal.push(`${donde}: no para de soplar`);
        }

        if (p.jug.some(j => j.fase === 'rueda')) {
          corre(p, 6);
          if (p.jug.some(j => j.fase === 'rueda')) {
            mal.push(`${donde}: sin viento sigue rodando`);
          }
        }
      }
    }
  }

  ver(
    !mal.length && mov > n * 0.75 && afuera > n,
    `Wind: ${n} pelotas quietas en el chorro en ${todos.length} hoyos, ${mov} se las llevó el viento y al resto la atajaba algo; ${afuera} de afuera, ninguna se movió; ${aspas} en el camino de un aspa o un bloque no cuentan; ${cae} cayeron al vacío, sin sumar golpes. Frenan a los ${(media / n).toFixed(1)} s de media, la peor a los ${peor.toFixed(0)}${mal.length ? ': ' + mal.slice(0, 6).join('; ') : ''}`
  );
  {
    // un tiro cruzado se corre; caerse por el viento no se repite
    const plano: Mundo = todos[0].m;
    const en = nuevoEntorno();
    const s = plano.salida;
    const h = plano.hoyos[0];
    const l = Math.hypot(h.x - s.x, h.z - s.z);
    const ux = (h.x - s.x) / l;
    const uz = (h.z - s.z) / l;
    let min = 9;
    for (const lado of [1, -1]) {
      en.rafagas = [{ dx: -uz * lado, dz: ux * lado, fuerza: 6, fin: 99, de: 0 }];
      const A = simular(plano, nuevaBola(s), ux, uz, 0.3, {}, nuevoEntorno()).b.p;
      const B = simular(plano, nuevaBola(s), ux, uz, 0.3, {}, en).b.p;
      min = Math.min(min, (B.x - A.x) * -uz * lado + (B.z - A.z) * ux * lado);
    }

    ver(min > 0.3, `Wind: un tiro corto se corre ${min.toFixed(2)} hacia donde sopla`);
  }

  {
    // el aire mide lo mismo que la hélice, en los ventiladores y en el poder
    const f = { dx: 1, dz: 0, fuerza: 6, fin: 9, de: 0, x: 0, z: 0 };
    const en = (x: number, z: number) => enChorro(f, { x, y: 0, z });
    ver(
      en(0.1, 0) &&
        en(80, 1) &&
        en(80, -1) &&
        !en(5, 1.2) &&
        !en(5, -1.2) &&
        !en(-0.1, 0) &&
        CANCHAS.every(c => c.hoyos.every(h => (h.ventiladores ?? []).every(v => v[4] === M.ANCHO_AIRE))),
      `viento: el chorro mide ${M.ANCHO_AIRE} de ancho en todos los ventiladores y en Wind, y Wind llega hasta el final`
    );
  }
}
if (va('pegajoso')) {
  // con Sticky Walls (y hielo la mitad de las veces) ningún bot se queda yendo y viniendo en un rincón
  let n = 0;
  let suma = 0;
  let peor = 0;
  const mal: string[] = [];
  for (const [i, { n: nombre, m }] of todos.entries()) {
    for (let v = 0; v < 2; v++) {
      let x = 0;
      let z = 0;
      let y = NaN;
      do {
        x = m.caja.x0 + Math.random() * (m.caja.x1 - m.caja.x0);
        z = m.caja.z0 + Math.random() * (m.caja.z1 - m.caja.z0);
        y = suelo(m, x, z);
      } while (y !== y || !(distNav(m.nav, x, z) < Infinity));

      let b = nuevaBola({ x, y, z });
      let k = 0;
      let listo = false;
      acomodar(m, b);
      const visto: V3[] = [];
      while (k < 22 && !listo) {
        const en = nuevoEntorno(Math.random() * 16);
        en.moco = true;
        en.hielo = (i + v) % 2 > 0;
        const q = planear(m, b, {}, en, ERROR, visto);
        const a = q.ang + normal() * ERROR.ang;
        const r = simular(
          m,
          b,
          Math.cos(a),
          -Math.sin(a),
          Math.max(0.03, Math.min(1, q.fuerza * (1 + normal() * ERROR.fuerza))),
          {},
          en
        );
        visto.push({ ...b.p });
        k++;
        if (r.fin === 'hoyo') {
          listo = true;
        } else if (r.fin !== 'caida') {
          b = r.b;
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

  ver(
    !mal.length,
    `pegajoso: los bots terminan ${n - mal.length} de ${n} desde cualquier lugar, con ${(suma / n).toFixed(1)} tiros de media y ${peor} como mucho${mal.length ? ': ' + mal.join('; ') : ''}`
  );
}
if (va('cajas')) {
  // cada caja "?" se rompe en una partida de verdad; el azar va con semilla para que la prueba dé siempre lo mismo
  const azar = Math.random;
  let s = 20260704;
  Math.random = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (const [n, ids] of [
    [2, IDS],
    [1, IDS.filter(k => PODERES[k].solo)]
  ] as const) {
    const { p, l } = nueva(n, { h: 0 });
    const j = p.jug[0];
    const c = new Map<string, number>();
    const N = 2000 * ids.length;
    let i = 0;
    while (i < N) {
      const b = p.bloques[i % p.bloques.length];
      b.vuelve = 0;
      j.poderes = [];
      j.reloj = 1e6;
      j.fase = 'rueda';
      j.salio = true;
      j.bola = nuevaBola({ ...b.p });
      empujar(j.bola, 1, 0, 0);
      l.length = 0;
      p.paso();
      const a = l.find(q => q.a === 'bloque');
      if (!a || a.a !== 'bloque' || !a.poder) {
        ver(false, 'cajas: una caja no dio poder');
        break;
      }

      c.set(a.poder, (c.get(a.poder) ?? 0) + 1);
      i++;
    }

    const e = N / ids.length;
    const chi = ids.reduce((q, k) => q + ((c.get(k) ?? 0) - e) ** 2 / e, 0);
    const v = [...c.values()];
    const g = ids.length - 1;
    const tope = g + 3.1 * Math.sqrt(2 * g) + 6;
    ver(
      c.size === ids.length && chi < tope,
      `cajas, ${n > 1 ? 'con rivales' : 'en solitario'}: ${N} rotas, salieron los ${c.size} poderes, entre ${((Math.min(...v) / N) * 100).toFixed(2)} % y ${((Math.max(...v) / N) * 100).toFixed(2)} % cada uno (parejo sería ${(100 / ids.length).toFixed(2)} %); chi² ${chi.toFixed(1)}, tope ${tope.toFixed(1)}`
    );
  }

  // lo que se elige en el mapa manda: primero lo propio de la caja, después lo del hoyo
  for (const [n, prueba, hoyo, propia, da] of [
    [2, false, ['wind', 'swap'], null, 'swap,wind'],
    [2, false, ['wind', 'swap'], ['zany'], 'zany'],
    [2, false, undefined, ['ice'], 'ice'],
    [1, true, ['swap'], null, 'swap'],
    [1, false, ['swap', 'wind'], null, 'wind']
  ] as [number, boolean, IdPoder[] | undefined, IdPoder[] | null, string][]) {
    const { p, l } = nueva(n, { h: 0 });
    const j = p.jug[0];
    const sale = new Set<string>();
    p.cfg.prueba = prueba;
    p.m = {
      ...p.m,
      datos: { ...p.m.datos, poderes: hoyo, deCubo: p.bloques.map((_, i) => (i ? null : propia)) }
    };
    for (let i = 0; i < 200; i++) {
      const b = p.bloques[0];
      b.vuelve = 0;
      j.poderes = [];
      j.reloj = 1e6;
      j.fase = 'rueda';
      j.salio = true;
      j.bola = nuevaBola({ ...b.p });
      empujar(j.bola, 1, 0, 0);
      l.length = 0;
      p.paso();
      for (const a of l) {
        if (a.a === 'bloque' && a.poder) {
          sale.add(a.poder);
        }
      }
    }

    ver(
      [...sale].sort().join() === da,
      `cajas: el hoyo da ${hoyo?.join('+') ?? 'cualquiera'} y la caja ${propia?.join('+') ?? 'lo mismo'}${prueba ? ', probando' : ''}, con ${n}: sale ${[...sale].sort().join('+')}`
    );
  }

  Math.random = azar;
}
if (va('poderes')) {
  {
    const { p, l } = nueva(1);
    const j = p.jug[0];
    j.reloj = 1e6;
    let n = 0;
    for (let i = 0; i < 40; i++) {
      while (!p.puede(j)) {
        p.paso();
      }

      p.disparar(j, i % 2 ? Math.PI : 0, 0.04);
      n++;
    }

    corre(p, 3);
    ver(
      j.golpes === n && j.fase !== 'listo' && !l.some(a => a.a === 'limite'),
      `sin máximo de golpes: ${n} tiros seguidos y el hoyo sigue abierto`
    );
  }

  {
    const { p } = nueva(1);
    const j = p.jug[0];
    j.golpes = 7;
    j.reloj = 0.01;
    corre(p, 0.1);
    ver(
      j.fase === 'listo' && j.golpes === sinTiempo(7, p.m.par) && j.golpes === 9,
      `reloj agotado con 7 golpes: anota ${j.golpes}`
    );
  }

  for (const turnos of [false, true]) {
    const mal: string[] = [];
    const libres: string[] = [];
    const no: string[] = [];
    for (const id of IDS) {
      const { p } = nueva(3, { turnos });
      const [a, b, c] = p.jug;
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

      const m = p.m;
      const q = { x: 0, y: 0, z: 0 };
      if (PODERES[id].pide === 'punto') {
        let k = 0;
        do {
          q.x = m.caja.x0 + Math.random() * (m.caja.x1 - m.caja.x0);
          q.z = m.caja.z0 + Math.random() * (m.caja.z1 - m.caja.z0);
        } while (motivoNoLugar(p, a, id, q.x, q.z) && k++ < 4000);
      }

      const ok = usarPoder(p, a, 0, { p: q, dir: 1, otro: b });
      const personal = PODERES[id].clase === 'personal' || id === 'swap';
      if (ok === personal) {
        mal.push(id + (ok ? ' se pudo' : ' no se pudo: ' + motivoNoUsar(p, a, id)));
      }

      (ok ? libres : no).push(id);
      const en = p.en;
      const efecto: Partial<Record<IdPoder, boolean>> = {
        steal: a.poderes[0] === 'magnet' && !b.poderes.length,
        unlova: a.repele > 0,
        gas: b.gas > 0 && c.gas > 0,
        bumper: en.puestos.length === 1,
        negro: en.puestos.length === 1,
        tornado: en.tornados.length === 1,
        wind: en.rafagas.length === 1,
        walls: en.moco,
        ice: en.hielo
      };
      if (
        ok &&
        !(
          efecto[id] ??
          ((b.prox as Record<string, boolean>)[id] &&
            (c.prox as Record<string, boolean>)[id] &&
            !(a.prox as Record<string, boolean>)[id])
        )
      ) {
        mal.push(id + ' sin efecto');
      }
    }

    ver(
      !mal.length,
      `después de embocar (${turnos ? 'por turnos' : 'todos a la vez'}) se usan ${libres.length}: ${libres.join(', ')}. Para el próximo hoyo: ${no.join(', ')}${mal.length ? ' | MAL: ' + mal.join('; ') : ''}`
    );
  }

  {
    // Unlovaball: a qué distancia empuja a una pelota quieta y cuánto la corre
    let lejos = 0;
    let corre0 = 0;
    for (let d = 1; d < 6; d += 0.1) {
      const { p } = nueva(2);
      const [a, b] = p.jug;
      const s = p.m.salida;
      const h = p.m.hoyos[0];
      const l = Math.hypot(h.x - s.x, h.z - s.z);
      const ux = (h.x - s.x) / l;
      const uz = (h.z - s.z) / l;
      a.salio = b.salio = true;
      const y = suelo(p.m, s.x + ux * d, s.z + uz * d);
      if (y !== y) {
        continue;
      }

      Object.assign(b.bola.p, { x: s.x + ux * d, y: y + M.RB, z: s.z + uz * d });
      a.poderes = ['unlova'];
      usarPoder(p, a, 0);
      corre(p, 4);
      const q = Math.hypot(b.bola.p.x - s.x, b.bola.p.z - s.z) - d;
      if (q > 0.2) {
        lejos = d;
        corre0 = Math.max(corre0, q);
      }
    }

    ver(
      lejos >= 3 && corre0 > 4,
      `Unlovaball: empuja pelotas quietas hasta a ${lejos.toFixed(1)} y las aleja hasta ${corre0.toFixed(1)}`
    );
  }

  {
    // bumpers puestos: tres choques y se rompen
    const { p, l } = nueva(2);
    const [a, b] = p.jug;
    const s = p.m.salida;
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
    while (p.en.puestos.length && n++ < 12) {
      Object.assign(b.bola.p, { x: s.x, y: s.y + M.RB, z: s.z });
      b.fase = 'apunta';
      p.disparar(b, Math.atan2(-(q.z - s.z), q.x - s.x), 0.5);
      const g0 = p.en.puestos[0].golpes;
      for (let i = 0; i < 1200 && p.en.puestos[0]?.golpes === g0; i++) {
        p.paso();
      }

      vidas.push(p.en.puestos.length ? VIDAS - p.en.puestos[0].golpes : 0);
      b.bola.v = { x: 0, y: 0, z: 0 };
    }

    ver(
      vidas.join() === '2,1,0' && l.some(a => a.a === 'rompe'),
      `bumper puesto: vidas después de cada choque ${vidas.join(', ')}`
    );
  }

  {
    // One Too Many: tres miras que no van juntas
    const T = Array.from({ length: 4000 }, (_, i) => tresMiras(i * 0.01));
    const med = (k: number) => T.reduce((a, t) => a + t[k], 0) / T.length;
    const m = [0, 1, 2].map(med);
    const sd = m.map((q, k) => Math.sqrt(T.reduce((a, t) => a + (t[k] - q) ** 2, 0) / T.length));
    const cor = (i: number, j: number) =>
      T.reduce((a, t) => a + (t[i] - m[i]) * (t[j] - m[j]), 0) / T.length / sd[i] / sd[j];
    const c = [cor(0, 1), cor(0, 2), cor(1, 2)];
    ver(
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

      ver(
        giros < 60 && Math.abs(max + min) < 0.002 && Math.abs(suma / n) < 0.003,
        `mira con fuerza ${f}: ${(giros / 60).toFixed(2)} cambios de lado por segundo, de ${((min * 180) / Math.PI).toFixed(1)}° a ${((max * 180) / Math.PI).toFixed(1)}°`
      );
    }
  }
}
if (va('aspas')) {
  // una pelota quieta donde pasa un aspa o un bloque: siempre la corre, nunca la atraviesa, y si la tira al vacío no suma golpe y vuelve donde ya no la alcanza
  const mal: string[] = [];
  let n = 0;
  let corridas = 0;
  let espera = 0;
  let cayeron = 0;
  let largo = 0;
  const libre = (m: Mundo, x: number, z: number) => {
    const y = suelo(m, x, z);
    const b = nuevaBola({ x, y, z });
    return (
      y === y &&
      distNav(m.nav, x, z) < Infinity &&
      !acomodar(m, b) &&
      !m.bumpers.some(q => Math.hypot(q.x - x, q.z - z) < M.R_BUMPER + M.RB) &&
      !m.hoyos.some(h => Math.hypot(h.x - x, h.z - z) < 1) &&
      !m.trampolines.some(q => Math.hypot(q.x - x, q.z - z) < 1.2) &&
      !m.portales.some(q => Math.hypot(q.x - x, q.z - z) < 1)
    );
  };

  CANCHAS.forEach((c, ic) =>
    c.hoyos.forEach((_, ih) => {
      let { p, l } = nueva(1, { c: ic, h: ih });
      let j = p.jug[0];
      const m = p.m;
      if (!m.aspas.length && !m.moviles.length) {
        return;
      }

      for (const [q, r] of [
        ...m.aspas.map(a => [a, a.largo + M.R_ASPA] as const),
        ...m.moviles.map(b => [b, Math.hypot(b.mx, b.mz) + Math.min(b.w, b.d) / 2] as const)
      ]) {
        for (let k = 0; k < 14; k++) {
          const a = k * 2.4;
          const d = q.hasOwnProperty('n')
            ? M.R_EJE + M.RB + 0.05 + (r - M.R_EJE - M.RB - 0.05) * ((k * 0.37) % 1)
            : 0;
          const x = q.x + (d ? Math.cos(a) * d : (q as { mx: number }).mx * Math.cos(a));
          const z = q.z + (d ? Math.sin(a) * d : (q as { mz: number }).mz * Math.cos(a));
          if (!libre(m, x, z)) {
            continue;
          }

          if (p.estado !== 'juego') {
            ({ p, l } = nueva(1, { c: ic, h: ih }));
            j = p.jug[0];
          }

          const y = suelo(m, x, z);
          p.en.t = k * 1.31;
          const hondo = (b: { p: V3; r: number }, f: number) =>
            m.aspas.some(a => {
              const dx = b.p.x - a.x;
              const dz = b.p.z - a.z;
              if (Math.abs(b.p.y - a.y - M.ALTO_ASPA) > 0.3) {
                return false;
              }

              for (let i = 0; i < a.n; i++) {
                const an = a.fase + a.w * p.en.t + (i * Math.PI * 2) / a.n;
                const ux = Math.cos(an);
                const uz = -Math.sin(an);
                const s = Math.max(0, Math.min(a.largo, dx * ux + dz * uz));
                if (Math.hypot(dx - ux * s, dz - uz * s) < M.R_ASPA + b.r - f) {
                  return true;
                }
              }

              return false;
            });
          for (let i = 0; i < 400; i++) {
            if (!laEmpujan(m, nuevaBola({ x, y, z }), p.en.t) && !hondo(nuevaBola({ x, y, z }), 0)) {
              break;
            }

            p.en.t += 0.05;
          } // la dejamos cuando no hay nada encima

          Object.assign(j, {
            bola: nuevaBola({ x, y, z }),
            salio: true,
            reloj: 1e6,
            golpes: 2,
            fase: 'apunta',
            empujado: false
          });
          l.length = 0;
          n++;
          let t = 0;
          let t0 = -1;
          let dentro = 0;
          let peor = 0;
          let cae = false;
          let vuelve = false;
          const T = 9;
          for (; t < T; t += F.DT) {
            p.paso();
            const L = l.splice(0);
            if (t0 < 0 && L.some(e => e.a === 'empuje' && e.por === 'aspa')) {
              t0 = t;
            }

            if (L.some(e => e.a === 'caida') && j.golpes > 2) {
              mal.push(`${c.id} ${ih + 1}: sumó golpe`);
            }

            if (L.some(e => e.a === 'caida')) {
              cae = true;
            }

            if (L.some(e => e.a === 'vuelve')) {
              vuelve = true;
              if (barrido(m, j.bola.p.x, j.bola.p.z, j.bola.p.y - j.bola.r)) {
                mal.push(`${c.id} ${ih + 1}: vuelve donde la alcanza`);
              }
            }

            const b = j.bola;
            if (j.fase !== 'cae' && j.fase !== 'listo') {
              dentro = hondo(b, 0.09) ? dentro + F.DT : 0;
              peor = Math.max(peor, dentro);
            }

            if (j.embocada) {
              break;
            }
          }

          if (t0 >= 0) {
            corridas++;
            espera = Math.max(espera, t0);
          } else {
            mal.push(`${c.id} ${ih + 1} (${x.toFixed(1)}, ${(-z).toFixed(1)}): no la corrió`);
          }

          if (cae) {
            cayeron++;
            if (!vuelve && t > T - 1.5) {
              cayeron--;
            }
          }

          largo = Math.max(largo, peor);
          if (peor > 0.12) {
            mal.push(
              `${c.id} ${ih + 1} (${x.toFixed(1)}, ${(-z).toFixed(1)}): el brazo le pasó por adentro ${peor.toFixed(2)} s`
            );
          }
        }
      }
    })
  );
  ver(
    !mal.length && corridas === n,
    `aspas: ${n} pelotas quietas en el camino de aspas y bloques, ${corridas} corridas (la que más esperó, ${espera.toFixed(1)} s) y ${cayeron} al vacío sin sumar golpe; un brazo encima de la pelota, ${largo.toFixed(3)} s como mucho${mal.length ? ' | MAL ' + mal.length + ': ' + mal.slice(0, 8).join('; ') : ''}`
  );
}
if (va('xl')) {
  // Super Size: no entra en el hoyo. Se traba en la boca, espera a que se le vaya el efecto, se achica y recién ahí cae y cuenta, sin sumar golpes
  const mal: string[] = [];
  const sin: string[] = [];
  let traban = 0;
  let menos = 9;
  let mas = 0;
  CANCHAS.forEach((c, ic) =>
    c.hoyos.forEach((_, ih) => {
      let aca = 0;
      for (let k = 0; k < 24 && aca < 3; k++) {
        const { p, l } = nueva(1, { c: ic, h: ih });
        const j = p.jug[0];
        const h = p.m.hoyos[0];
        const a = k * 2.4;
        const d = 1.3 + (k % 3) * 0.4;
        const x = h.x + Math.cos(a) * d;
        const z = h.z + Math.sin(a) * d;
        const y = suelo(p.m, x, z);
        const n = `${c.id} ${ih + 1}`;
        if (
          y !== y ||
          Math.abs(y - h.y) > (enPlena(p.m, x, z) ? 0.5 : 0.1) ||
          copaCerca(p.m, { x, z }) !== h ||
          !(distNav(p.m.nav, x, z) < Infinity)
        ) {
          continue;
        }

        const b = nuevaBola({ x, y, z });
        if (acomodar(p.m, b)) {
          continue;
        }

        p.en.t = k * 1.7;
        Object.assign(j, { bola: b, salio: true, reloj: 1e6, golpes: 2 });
        j.prox.super = true;
        ajustarTamano(p, j);
        if (j.bola.r <= M.RH) {
          mal.push(`${n}: no creció`);
        }

        p.disparar(j, Math.atan2(-(h.z - j.bola.p.z), h.x - j.bola.p.x), 0.26);
        let t = 0;
        let t0 = -1;
        for (let i = 0; i < 9 / F.DT && j.fase !== 'listo' && j.fase !== 'apunta'; i++) {
          p.paso();
          t += F.DT;
          const q = l.splice(0).map(e => e.a);
          if (q.includes('trabada')) {
            if (t0 >= 0) {
              mal.push(`${n}: se trabó dos veces`);
            }

            t0 = t;
            const h = copaCerca(p.m, j.bola.p);
            if (
              j.bola.r <= M.RH ||
              Math.hypot(j.bola.p.x - h.x, j.bola.p.z - h.z) > 0.3 ||
              j.bola.p.y - h.y < 0.1
            ) {
              mal.push(`${n}: mal apoyada`);
            }
          }

          if (q.includes('embocada')) {
            if (t0 < 0) {
              mal.push(`${n}: entró siendo XL`);
            } else {
              menos = Math.min(menos, t - t0);
              mas = Math.max(mas, t - t0);
            }

            if (j.bola.r !== M.RB) {
              mal.push(`${n}: cayó sin achicarse`);
            }
          }
        }

        if (t0 >= 0) {
          traban++;
          aca++;
          if (j.fase !== 'listo' || !j.embocada || j.golpes !== 3 + copaCerca(p.m, j.bola.p).suma) {
            mal.push(`${n}: ${j.fase} con ${j.golpes} golpes`);
          }
        }
      }

      if (!aca) {
        sin.push(`${c.id} ${ih + 1}`);
      }
    })
  );
  ver(
    !mal.length && !sin.length && menos >= T_TRABA && mas < T_TRABA + 0.3,
    `Super Size: ${traban} pelotas trabadas en la boca de los ${todos.length} hoyos; todas caen entre ${menos.toFixed(2)} y ${mas.toFixed(2)} s después, sin sumar golpes${sin.length ? '; en ningún tiro se trabó: ' + sin.join(', ') : ''}${mal.length ? ' | MAL: ' + mal.slice(0, 6).join('; ') : ''}`
  );
  // tirada a cualquier lado: ni se trepa a las paredes ni termina en un lugar imposible (a fondo en las lomas de Neón puede volar, como cualquier pelota)
  let n = 0;
  let raras = 0;
  let afuera = 0;
  const donde = new Map<string, number>();
  for (const { n: q, m } of todos) {
    for (let i = 0; i < 40; i++) {
      const b = nuevaBola(m.salida);
      b.p.y += M.RXL - b.r;
      b.r = M.RXL;
      const a = Math.random() * 6.283;
      const r = simular(
        m,
        b,
        Math.cos(a),
        Math.sin(a),
        0.3 + Math.random() * 0.7,
        {},
        nuevoEntorno(Math.random() * 30)
      );
      n++;
      const p = r.b.p;
      if (!Number.isFinite(p.x + p.y + p.z) || r.fin === 'rueda') {
        raras++;
      }

      if (r.fin === 'caida' && !m.costados.some(c => !c.pared)) {
        afuera++;
        donde.set(q, (donde.get(q) ?? 0) + 1);
      }
    }
  }

  ver(
    !raras && afuera <= n * 0.003,
    `Super Size: ${n} tiros a cualquier lado, ${raras} sin terminar y ${afuera} por arriba de una pared${afuera ? ' (' + [...donde].map(d => d.join(' ')).join(', ') + ')' : ''}`
  );
  {
    // en red: las demás pantallas también la ven achicarse y caer
    const P: Partida[] = [];
    const visto: string[] = [];
    for (let e = 0; e < 2; e++) {
      const p: Partida = new Partida(
        {
          modo: 'casual',
          canchas: [{ i: 0, espejo: false }],
          turnos: false,
          jugadores: H(2).map((f, i) => ({ ...f, tipo: i === e ? 'humano' : 'remoto' }))
        },
        x => {
          if (e && 'j' in x && x.j.i === 0) {
            visto.push(x.a);
          }

          if (!e && 'j' in x && p && p.propio(x.j) && P[1]) {
            recibirAviso(P[1], JSON.parse(JSON.stringify(empacarAviso(x))) as AvisoRed);
          }
        },
        () => new Promise(() => {})
      );
      P.push(p);
    }

    for (const p of P) {
      p.iniciarHoyo(0, 0);
      p.empezar();
    }

    const j = P[0].jug[0];
    const r = P[1].jug[0];
    const h = P[0].m.hoyos[0];
    Object.assign(j, { bola: nuevaBola({ x: h.x, y: h.y, z: h.z + 1.5 }), salio: true, reloj: 1e6 });
    j.prox.super = true;
    ajustarTamano(P[0], j);
    P[0].disparar(j, Math.PI / 2, 0.24);
    let grande = false;
    for (let i = 0; i < 9 / F.DT && j.fase !== 'listo'; i++) {
      P[0].paso();
      P[1].paso();
      if (r.traba > 0 && r.tiro.super) {
        grande = true;
      }
    }

    ver(
      grande &&
        r.fase === 'listo' &&
        r.embocada &&
        r.bola.r === M.RB &&
        r.golpes === j.golpes &&
        visto.indexOf('trabada') < visto.indexOf('suelta') &&
        visto.indexOf('suelta') < visto.indexOf('embocada'),
      `Super Size en red: la otra pantalla vio ${visto.filter(a => a !== 'fisica').join(', ')}`
    );
  }
}
if (va('canje')) {
  const pie = (j: Jugador) => [j.bola.p.x, j.bola.p.y - j.bola.r, j.bola.p.z];
  const junto = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.02;
  const azarLibre = (p: Partida, j: Jugador) => {
    const c = p.m.caja;
    let q;
    do {
      q = { x: c.x0 + Math.random() * (c.x1 - c.x0), y: 0, z: c.z0 + Math.random() * (c.z1 - c.z0) };
    } while (Math.hypot(j.bola.p.x - q.x, j.bola.p.z - q.z) > 1e9 || !libre(p, q));

    return q;
  };

  const libre = (p: Partida, q: V3) => {
    const y = suelo(p.m, q.x, q.z);
    const b = nuevaBola({ ...q, y });
    if (
      !(y === y) ||
      !(distNav(p.m.nav, q.x, q.z) < Infinity) ||
      p.m.hoyos.some(h => Math.hypot(h.x - q.x, h.z - q.z) < 1)
    ) {
      return false;
    }

    return !acomodar(p.m, b) && !enPlena(p.m, q.x, q.z);
  };

  const poner = (p: Partida, j: Jugador) => {
    const q = azarLibre(p, j);
    j.bola = nuevaBola({ ...q, y: suelo(p.m, q.x, q.z) }, j.i);
    j.salio = true;
    j.reloj = 1e6;
  };

  {
    // en los 36 hoyos: cada una queda donde estaba la otra, sin golpes, sin moverse después y con su propio tamaño
    let n = 0;
    const mal: string[] = [];
    for (let c = 0; c < CANCHAS.length; c++) {
      for (let h = 0; h < CANCHAS[c].hoyos.length; h++) {
        for (let k = 0; k < 6; k++) {
          const { p, l } = nueva(3, { c, h, turnos: k % 2 === 1 });
          const [a, b] = p.jug;
          for (const j of p.jug) {
            poner(p, j);
          }

          if (p.cfg.turnos) {
            p.turno = a;
          }

          a.golpes = 3;
          b.golpes = 1;
          a.poderes = ['ice', 'swap'];
          if (k === 2) {
            b.prox.super = true;
            b.bola.r = M.RXL;
            b.bola.p.y += M.RXL - M.RB;
          }

          const A = pie(a);
          const B = pie(b);
          const ok = usarPoder(p, a, 1, { otro: b });
          n++;
          if (
            !ok ||
            !junto(pie(a), B) ||
            (k !== 2 && !junto(pie(b), A)) ||
            a.golpes !== 3 ||
            b.golpes !== 1 ||
            a.poderes.join() !== 'ice' ||
            !l.some(q => q.a === 'poder' && q.id === 'swap' && q.otro === b) ||
            (k === 2 && b.bola.r !== M.RXL)
          ) {
            mal.push(`${CANCHAS[c].id} ${h + 1}/${k}`);
          }

          if (p.m.moviles.length || p.m.aspas.length) {
            continue;
          }

          corre(p, 1.5);
          if (!junto(pie(a), B)) {
            mal.push(`${CANCHAS[c].id} ${h + 1}/${k} se movió`);
          }
        }
      }
    }

    ver(
      !mal.length,
      `Swap Places: ${n} cambios en los ${todos.length} hoyos, ${mal.length} mal${mal.length ? ': ' + mal.slice(0, 8).join('; ') : ''}`
    );
  }

  {
    // con quién no se puede: rodando, embocada, sin salir todavía o uno mismo. No se gasta
    const { p } = nueva(2);
    const [a, b] = p.jug;
    for (const j of p.jug) {
      poner(p, j);
    }

    a.poderes = ['swap'];
    const r: string[] = [];
    for (const [t, f] of [
      [
        'rodando',
        () => {
          b.fase = 'rueda';
        }
      ],
      [
        'cayendo',
        () => {
          b.fase = 'cae';
        }
      ],
      [
        'embocada',
        () => {
          b.fase = 'listo';
        }
      ],
      [
        'sin salir',
        () => {
          b.fase = 'apunta';
          b.salio = false;
        }
      ]
    ] as const) {
      f();
      if (usarPoder(p, a, 0, { otro: b }) || a.poderes.length !== 1 || !motivoNoUsar(p, a, 'swap')) {
        r.push(t);
      }
    }

    b.salio = true;
    if (usarPoder(p, a, 0, { otro: a }) || usarPoder(p, a, 0)) {
      r.push('sin rival');
    }

    a.fase = 'listo';
    if (usarPoder(p, a, 0, { otro: b })) {
      r.push('después de embocar');
    }

    a.fase = 'apunta';
    ver(
      !r.length && usarPoder(p, a, 0, { otro: b }),
      `Swap Places no deja elegir una pelota rodando, cayendo, embocada o sin salir, y no se gasta${r.length ? ' | MAL: ' + r.join(', ') : ''}`
    );
  }

  {
    // en línea, con demora: tres equipos, y a veces el rival tira justo antes de enterarse. Al final todos ven lo mismo (una pelota embocada puede ir hundiéndose con unas décimas de diferencia)
    let mal = 0;
    let tarde = 0;
    let dobles = 0;
    const N = 300;
    for (let k = 0; k < N; k++) {
      const cola: { t: number; a: number; m: AvisoRed }[] = [];
      const P: Partida[] = [];
      let t = 0;
      const lag = 0.05 + Math.random() * 0.25;
      const c = k % 6;
      const h = ((k / 6) | 0) % 6;
      for (let e = 0; e < 3; e++) {
        const p: Partida = new Partida(
          {
            modo: 'casual',
            canchas: [{ i: c, espejo: false }],
            turnos: false,
            jugadores: H(3).map((f, i) => ({ ...f, tipo: i === e ? 'humano' : 'remoto' }))
          },
          x => {
            if ('j' in x && p && p.propio(x.j) && x.a !== 'fisica') {
              const m = JSON.parse(JSON.stringify(empacarAviso(x))) as AvisoRed;
              for (let o = 0; o < 3; o++) {
                if (o !== e) {
                  cola.push({ t: t + (e === 0 || o === 0 ? lag : lag * 2), a: o, m });
                }
              }
            }
          },
          () => new Promise(() => {})
        );
        P.push(p);
      }

      for (const p of P) {
        p.iniciarHoyo(0, h);
        p.empezar();
      }

      cola.length = 0;
      const sit = [0, 1, 2].map(() => azarLibre(P[0], P[0].jug[0]));
      for (const p of P) {
        p.jug.forEach((j, i) => {
          j.bola = nuevaBola({ ...sit[i], y: suelo(p.m, sit[i].x, sit[i].z) }, i);
          j.salio = true;
          j.reloj = 1e6;
          j.golpes = 2;
        });
      }

      const anda = (s: number) => {
        for (let i = 0; i < s / F.DT; i++) {
          t += F.DT;
          for (const p of P) {
            p.paso();
          }

          for (let q = 0; q < cola.length; q++) {
            if (cola[q].t <= t) {
              const [x] = cola.splice(q--, 1);
              recibirAviso(P[x.a], x.m);
            }
          }
        }
      };

      const e = k % 3;
      const o = (e + 1) % 3;
      const A = P[e].jug[e];
      const B = P[o].jug[o];
      A.poderes = ['swap'];
      if (k % 2) {
        tarde++;
        P[o].disparar(B, Math.random() * 6.28, 0.5);
      }

      if (k % 7 === 0) {
        dobles++;
        B.poderes = ['swap'];
      }

      if (!usarPoder(P[e], A, 0, { otro: P[e].jug[o] })) {
        mal++;
        continue;
      }

      if (k % 7 === 0 && B.fase === 'apunta') {
        usarPoder(P[o], B, 0, { otro: P[o].jug[k % 14 ? e : (o + 1) % 3] });
      }

      anda(1.2);
      const f = P.map(p =>
        p.jug
          .map(
            j =>
              `${j.golpes} ${j.fase} ${
                j.fase === 'listo'
                  ? ''
                  : pie(j)
                      .map(v => v.toFixed(2).replace('-0.00', '0.00'))
                      .join()
              }`
          )
          .join(' | ')
      );
      if (new Set(f).size > 1 && !P[0].m.moviles.length && !P[0].m.aspas.length) {
        mal++;
        if (mal < 4) {
          console.log('  ', c, h, k, '\n   ' + f.join('\n   '));
        }
      }
    }

    ver(
      !mal,
      `Swap Places en línea: ${N} cambios con demora, ${tarde} con el rival tirando a la vez y ${dobles} cruzados; ${mal} partidas distintas entre equipos`
    );
  }
}
const PUNTO: IdPoder[] = ['bumper', 'negro', 'tornado', 'teleport'];
if (va('lugares')) {
  // los poderes van justo donde se apunta: nunca se corren solos. Donde no entran, o taparían un hoyo, no se puede
  const no: string[] = [];
  const vale: Record<string, number> = {};
  const total: Record<string, number> = {};
  const R = M.RH + M.R_BUMPER + M.RB;
  let n = 0;
  let ms = 0;
  let peor = 0;
  let pegados = 0;
  let puestos = 0;
  let tiros = 0;
  let entran = 0;
  for (const [c, C] of CANCHAS.entries()) {
    for (let h = 0; h < C.hoyos.length; h++) {
      const { p } = nueva(1, { c, h });
      const j = p.jug[0];
      const m = p.m;
      const H0 = m.hoyos[0];
      const q = `${C.id} ${h + 1}`;
      j.salio = true;
      const enCopa = (x: number, z: number) => m.hoyos.find(o => Math.hypot(o.x - x, o.z - z) < M.RH + 0.06);
      const prueba = (id: IdPoder, x: number, z: number, donde: string) => {
        if (id === 'teleport') {
          const y = suelo(m, x + 0.9, z);
          Object.assign(j.bola.p, { x: x + 0.9, y: y === y ? y + M.RB : H0.y + M.RB, z });
        }

        const t0 = performance.now();
        const l = apuntarLugar(p, j, id, { x, y: H0.y, z });
        const t = performance.now() - t0;
        ms += t;
        peor = Math.max(peor, t);
        n++;
        total[id] = (total[id] ?? 0) + 1;
        if (!l.mal) {
          vale[id] = (vale[id] ?? 0) + 1;
        }

        const D = (id === 'teleport' && !l.mal && enCopa(x, z)) || { x, z };
        if (l.p.x !== D.x || l.p.z !== D.z || l.p.y !== l.p.y) {
          no.push(`${q} ${id} ${donde}: se corrió a ${l.p.x.toFixed(2)}, ${l.p.z.toFixed(2)}`);
        }

        j.poderes = [id];
        const pone = l.mal ? usarPoder(p, j, 0, { p: l.p }) : false;
        if (pone) {
          no.push(`${q} ${id} ${donde}: se pudo poner igual (${l.mal})`);
        }
      };

      for (const id of PUNTO) {
        for (const d of [0, 0.3, 0.6, 0.8, 1, 1.5]) {
          for (let k = 0; k < 8; k++) {
            prueba(id, H0.x + Math.cos(k * 0.785) * d, H0.z + Math.sin(k * 0.785) * d, `a ${d} del hoyo`);
          }
        }

        for (let x = m.caja.x0; x < m.caja.x1; x += 1.13) {
          for (let z = m.caja.z0; z < m.caja.z1; z += 1.13) {
            if (suelo(m, x, z) === suelo(m, x, z)) {
              prueba(id, x, z, `en ${x.toFixed(1)}, ${z.toFixed(1)}`);
            }
          }
        }

        prueba(id, m.salida.x, m.salida.z, 'en la salida');
      }

      // contra el hoyo: un pelito más cerca de lo permitido, nunca; un pelito más lejos, siempre que haya piso y nada en el medio
      for (const H of m.hoyos) {
        for (let k = 0; k < 24; k++) {
          for (const id of ['bumper', 'negro'] as IdPoder[]) {
            const a = (k * Math.PI) / 12;
            const P = (d: number) => [H.x + Math.cos(a) * d, H.z + Math.sin(a) * d] as const;
            if (!motivoNoLugar(p, j, id, ...P(R - 0.01))) {
              no.push(`${q}: ${id} encima del hoyo`);
            }

            const w = motivoNoLugar(p, j, id, ...P(R + 0.01));
            if (!w) {
              pegados++;
            }
          }
        }
      }

      // siete bumpers tirados a propósito contra el hoyo, donde se pueda: siempre queda una entrada, y una pelota tirada por ahí emboca (en una loma hay que apuntar un poquito al costado)
      for (const id of ['bumper', 'negro'] as IdPoder[]) {
        p.en.puestos = [];
        for (let k = 0; k < 160 && p.en.puestos.length < 7; k++) {
          const a = Math.random() * 6.283;
          const d = R + Math.random() * 0.5;
          const x = H0.x + Math.cos(a) * d;
          const z = H0.z + Math.sin(a) * d;
          const l = apuntarLugar(p, j, id, { x, y: 0, z });
          if (!l.mal) {
            p.en.puestos.push({ id: 50 + k, tipo: id as 'bumper', p: l.p, golpes: 0, de: 0 });
            puestos++;
          }
        }

        const E0 = entradas(m, []);
        const E = entradas(
          m,
          p.en.puestos.map(q => q.p)
        );
        E.forEach((e, k) => {
          if (E0[k].l.length && !e.l.length) {
            no.push(`${q}: siete ${id} cerraron la copa ${k + 1}`);
          }
        });
        if (
          E[0].l.length &&
          !m.aspas.length &&
          !m.moviles.length &&
          !m.ventiladores.length &&
          !m.impulsos.length
        ) {
          tiros++;
          if (
            E[0].l.some(([x, z]) =>
              [0, 0.05, -0.05, 0.1, -0.1, 0.16, -0.16, 0.24, -0.24].some(g =>
                [0.12, 0.16, 0.2, 0.25, 0.3, 0.4].some(f => {
                  const b = nuevaBola({
                    x: H0.x + x * 1.9,
                    y: suelo(m, H0.x + x * 1.9, H0.z + z * 1.9),
                    z: H0.z + z * 1.9
                  });
                  const e = nuevoEntorno(0);
                  e.puestos = p.en.puestos.map(q => ({ ...q }));
                  return (
                    b.p.y === b.p.y &&
                    simular(
                      m,
                      b,
                      z * Math.sin(g) - x * Math.cos(g),
                      -z * Math.cos(g) - x * Math.sin(g),
                      f,
                      {},
                      e
                    ).fin === 'hoyo'
                  );
                })
              )
            )
          ) {
            entran++;
          } else {
            no.push(`${q}: con siete ${id} no hay cómo embocar`);
          }
        }
      }

      p.en.puestos = [];
    }
  }

  ver(
    !no.length && pegados > 1000,
    `lugares: ${n} puntos en los ${todos.length} hoyos, siempre justo donde se apunta; ${pegados} pegados al borde de una copa (a ${R.toFixed(2)} del centro) y ${puestos} de a siete alrededor: la pelota emboca en ${entran} de ${tiros}. ${no.length} mal${no.length ? ': ' + no.slice(0, 8).join('; ') : ''}. ${(ms / n).toFixed(3)} ms por punto, el peor ${peor.toFixed(1)}`
  );
  console.log(
    '  se puede poner en: ' +
      PUNTO.map(id => `${id} ${((vale[id] / total[id]) * 100).toFixed(0)} %`).join(', ')
  );
}
if (va('telehoyo')) {
  // Teleport vale adentro del hoyo: cae al centro, emboca y no suma golpes; una XL queda trabada hasta achicarse; con un bumper encima, no
  let n = 0;
  const mal: string[] = [];
  for (const [c, C] of CANCHAS.entries()) {
    for (let h = 0; h < C.hoyos.length; h++) {
      for (let k = 0; k < 6; k++) {
        const { p, l } = nueva(2, { c, h, turnos: k === 1 });
        const a = p.jug[0];
        const H0 = p.m.hoyos[0];
        const g = k ? 3 : 0;
        const q = `${C.id} ${h + 1}/${k}`;
        p.jug[1].reloj = a.reloj = 1e6;
        if (p.cfg.turnos) {
          p.turno = a;
        }

        a.golpes = g;
        a.salio = true;
        a.poderes = ['teleport'];
        if (k === 2) {
          a.prox.super = true;
          a.bola.r = M.RXL;
        }

        if (k === 3) {
          a.prox.fun = true;
          aplicarPoder(p, p.jug[1], 'fun');
          corre(p, 0.1);
        }

        const an = Math.random() * 6.283;
        const d = Math.random() * (M.RH + 0.04);
        const x = H0.x + Math.cos(an) * d;
        const z = H0.z + Math.sin(an) * d;
        Object.assign(a.bola.p, { x: H0.x + 3, y: H0.y + a.bola.r, z: H0.z + 2 });
        n++;
        if (k === 4) {
          p.en.puestos.push({
            id: 9,
            tipo: 'bumper',
            p: { x: H0.x + 0.3, y: H0.y, z: H0.z },
            golpes: 0,
            de: 1
          } as never);
          if (
            !motivoNoLugar(p, a, 'teleport', x, z) ||
            usarPoder(p, a, 0, { p: { x, y: 0, z } }) ||
            a.poderes.length !== 1
          ) {
            mal.push(`${q} entró con un bumper encima`);
          }

          continue;
        }

        if (k === 5) {
          Object.assign(a.bola.p, { x: H0.x + 9 });
          if (!motivoNoLugar(p, a, 'teleport', x, z) || usarPoder(p, a, 0, { p: { x, y: 0, z } })) {
            mal.push(`${q} llegó desde más lejos que el círculo`);
          }

          continue;
        }

        const L = apuntarLugar(p, a, 'teleport', { x, y: 0, z });
        if (L.mal || Math.hypot(L.p.x - H0.x, L.p.z - H0.z) > 0.001) {
          mal.push(`${q} no apunta al hoyo: ${L.mal}`);
        }

        if (!usarPoder(p, a, 0, { p: L.p })) {
          mal.push(`${q} no se pudo`);
          continue;
        }

        if (k === 2) {
          corre(p, 1);
          if (a.embocada || !(a.traba > 0)) {
            mal.push(`${q} la XL no quedó trabada`);
          }

          corre(p, T_TRABA + 2);
        } else {
          corre(p, 2);
        }

        if (
          !a.embocada ||
          a.golpes !== Math.max(1, g) ||
          a.poderes.length ||
          !l.some(e => e.a === 'embocada')
        ) {
          mal.push(`${q} ${a.fase}, golpes ${a.golpes}`);
        }
      }
    }
  }

  {
    // en línea: el otro equipo la ve embocar con los mismos golpes
    const cola: AvisoRed[] = [];
    const [A, B] = [0, 1].map(e => {
      const p: Partida = new Partida(
        {
          modo: 'casual',
          canchas: [{ i: 0, espejo: false }],
          turnos: false,
          jugadores: H(2).map((f, i) => ({ ...f, tipo: i === e ? 'humano' : 'remoto' }))
        },
        x => {
          if ('j' in x && p && p.propio(x.j) && x.a !== 'fisica' && !e) {
            cola.push(JSON.parse(JSON.stringify(empacarAviso(x))));
          }
        },
        () => new Promise(() => {})
      );
      return p;
    });
    for (const p of [A, B]) {
      p.iniciarHoyo(0, 0);
      p.empezar();
      for (const j of p.jug) {
        j.reloj = 1e6;
        j.golpes = 2;
        j.salio = true;
      }
    }

    const a = A.jug[0];
    const H0 = A.m.hoyos[0];
    a.poderes = ['teleport'];
    Object.assign(a.bola.p, { x: H0.x + 2, y: H0.y + a.bola.r, z: H0.z });
    cola.length = 0;
    const ok = usarPoder(A, a, 0, { p: { ...H0 } });
    corre(A, 2);
    for (const m of cola) {
      recibirAviso(B, m);
    }

    corre(B, 1);
    n++;
    if (!ok || !B.jug[0].embocada || B.jug[0].golpes !== 2 || B.jug[0].poderes.length) {
      mal.push(`en línea: ${B.jug[0].fase}, golpes ${B.jug[0].golpes}`);
    }
  }

  ver(
    !mal.length,
    `Teleport al hoyo: ${n} casos en los ${todos.length} hoyos, ${mal.length} mal${mal.length ? ': ' + mal.slice(0, 8).join('; ') : ''}`
  );
}
if (va('encima')) {
  // un bumper encima de una pelota quieta la corre, sin golpes de más y sin trabarla
  let n = 0;
  let corridas = 0;
  let rotos = 0;
  const mal: string[] = [];
  for (const [c, C] of CANCHAS.entries()) {
    for (let h = 0; h < C.hoyos.length; h++) {
      for (let k = 0; k < 6; k++) {
        const tee = k < 2;
        const { p, l } = nueva(tee ? 4 : 2, { c, h });
        const m = p.m;
        const a = p.jug[0];
        const b = p.jug[1];
        for (const j of p.jug) {
          j.reloj = 1e6;
        }

        if (!tee) {
          const x = m.caja.x0 + Math.random() * (m.caja.x1 - m.caja.x0);
          const z = m.caja.z0 + Math.random() * (m.caja.z1 - m.caja.z0);
          const q = apuntarLugar(p, b, 'bumper', { x, y: 0, z });
          if (q.mal) {
            k--;
            continue;
          }

          b.salio = true;
          const o = Math.random() * 6.3;
          const d = Math.random() * 0.5;
          const B = nuevaBola(
            {
              x: q.p.x + Math.cos(o) * d,
              y: suelo(m, q.p.x + Math.cos(o) * d, q.p.z + Math.sin(o) * d),
              z: q.p.z + Math.sin(o) * d
            },
            1
          );
          if (B.p.y !== B.p.y || acomodar(m, B)) {
            k--;
            continue;
          }

          b.bola = B;
        }

        const id: IdPoder = k % 2 ? 'negro' : 'bumper';
        const q = apuntarLugar(p, a, id, { ...b.bola.p });
        if (q.mal) {
          k--;
          continue;
        }

        n++;
        a.poderes = [id];
        if (!usarPoder(p, a, 0, { p: q.p })) {
          mal.push(`${C.id} ${h + 1} no se pudo`);
          continue;
        }

        corre(p, 0.1);
        if (l.some(x => x.a === 'empuje' && x.por === 'bumper')) {
          corridas++;
        }

        if (l.some(x => x.a === 'rompe')) {
          rotos++;
        }

        corre(p, 25);
        for (let i = 0; i < 25 && p.jug.some(j => j.fase === 'rueda' || j.fase === 'cae'); i++) {
          corre(p, 1);
        } // un aspa la puede estar corriendo justo ahora

        for (const j of p.jug) {
          const P = j.bola.p;
          if (j.fase !== 'apunta' && j.fase !== 'listo') {
            mal.push(`${C.id} ${h + 1} sigue ${j.fase}`);
          } else if (j.golpes > 0 && !j.embocada) {
            mal.push(`${C.id} ${h + 1} sumó ${j.golpes}`);
          } else if (
            j.fase === 'apunta' &&
            p.en.puestos.some(
              q =>
                Math.hypot(q.p.x - P.x, q.p.z - P.z) < M.R_BUMPER + j.bola.r - 0.05 &&
                Math.abs(q.p.y - P.y + j.bola.r) < 0.3
            )
          ) {
            mal.push(`${C.id} ${h + 1} quedó adentro`);
          }
        }
      }
    }
  }

  ver(
    !mal.length,
    `encima: ${n} bumpers sobre pelotas quietas, ${corridas} las corrieron y ${rotos} se rompieron por falta de lugar${mal.length ? ' | MAL ' + mal.length + ': ' + mal.slice(0, 8).join('; ') : ''}`
  );
}
if (va('tapado')) {
  // un bumper justo en el hoyo: los bots lo rompen y embocan
  let n = 0;
  let ok = 0;
  let g = 0;
  const mal: string[] = [];
  for (const [i, { n: nombre, m }] of todos.entries()) {
    if (i % 3) {
      continue;
    }

    const h = m.hoyos[0];
    const en = nuevoEntorno();
    en.puestos = [
      {
        id: 1,
        tipo: 'bumper',
        p: { x: h.x + (Math.random() - 0.5) * 0.4, y: h.y, z: h.z + (Math.random() - 0.5) * 0.4 },
        golpes: 0,
        de: 0
      } as never
    ];
    let b = nuevaBola(m.salida);
    let k = 0;
    let listo = false;
    n++;
    while (k < 22 && !listo) {
      const q = planear(m, b, {}, en);
      const a = q.ang + normal() * ERROR.ang;
      const r = simular(m, b, Math.cos(a), -Math.sin(a), Math.max(0.04, Math.min(1, q.fuerza)), {}, en, e => {
        if (e.tipo === 'puesto' && en.puestos.length && ++en.puestos[0].golpes >= VIDAS) {
          en.puestos = [];
        }
      });
      k++;
      if (r.fin === 'hoyo') {
        listo = true;
      } else if (r.fin !== 'caida') {
        b = r.b;
      }
    }

    if (listo) {
      ok++;
      g += k;
    } else {
      mal.push(`${nombre} (bumper con ${en.puestos[0]?.golpes ?? 'fuera'})`);
    }
  }

  ver(
    ok >= n - 1,
    `tapado: con un bumper encima del hoyo, los bots terminan ${ok} de ${n}, con ${(g / ok).toFixed(1)} tiros de media${mal.length ? ' | no: ' + mal.join('; ') : ''}`
  );
}
if (va('paredes')) {
  // tiros al azar con bumpers apretados contra las paredes: nada las atraviesa ni queda atrapado
  let n = 0;
  let cruces = 0;
  let atrap = 0;
  let tMax = 0;
  const mal: string[] = [];
  for (const [c, C] of CANCHAS.entries()) {
    for (let h = 0; h < C.hoyos.length; h++) {
      const { p } = nueva(1, { c, h });
      const m = p.m;
      const j = p.jug[0];
      const en = nuevoEntorno();
      for (let k = 0; k < 14; k++) {
        const q = apuntarLugar(p, j, 'bumper', {
          x: m.caja.x0 + Math.random() * (m.caja.x1 - m.caja.x0),
          y: 0,
          z: m.caja.z0 + Math.random() * (m.caja.z1 - m.caja.z0)
        });
        if (q.mal) {
          continue;
        }

        const u = { id: k, tipo: k % 3 ? 'bumper' : 'negro', p: q.p, golpes: 0, de: 0 } as never;
        p.en.puestos.push(u);
      }

      let b = nuevaBola(m.salida);
      for (let k = 0; k < 90; k++) {
        en.puestos = p.en.puestos.map(q => ({ ...q, golpes: 0 }));
        en.t = Math.random() * 16;
        const q = copiaBola(b);
        const a = Math.random() * 6.283;
        n++;
        golpear(q, Math.cos(a), Math.sin(a), 0.1 + Math.random() * 0.9, {});
        let r;
        let cr = false;
        do {
          const px = q.p.x;
          const pz = q.p.z;
          r = paso(m, q, en, e => {
            if (e.tipo === 'puesto') {
              const i = en.puestos.findIndex(x => x.id === e.id);
              if (i >= 0 && ++en.puestos[i].golpes >= VIDAS) {
                en.puestos.splice(i, 1);
              }
            }
          });
          en.t += F.DT;
          if (
            r === 'rueda' &&
            q.p.y < suelo(m, q.p.x, q.p.z) + 0.35 &&
            Math.hypot(px - q.p.x, pz - q.p.z) < 0.5
          ) {
            for (const w of m.cajas) {
              const [u, y] = enCaja(w, q.p.x, q.p.z);
              if (Math.abs(u) < w.w / 2 && Math.abs(y) < w.d / 2) {
                cr = true;
              }
            }
          }
        } while (r === 'rueda');

        tMax = Math.max(tMax, q.t);
        if (cr) {
          cruces++;
          mal.push(`${C.id} ${h + 1}`);
        }

        if (r === 'quieta') {
          acomodar(m, q);
          if (!(distNav(m.nav, q.p.x, q.p.z) < Infinity)) {
            atrap++;
            mal.push(`${C.id} ${h + 1} atrapada`);
          }

          b = q;
        } else {
          b = nuevaBola(m.salida);
        }
      }
    }
  }

  ver(
    !cruces && !atrap,
    `paredes: ${n} tiros entre bumpers pegados a las paredes, ${cruces} las cruzaron y ${atrap} quedaron atrapadas. El más largo, ${tMax.toFixed(1)} s${mal.length ? ' | ' + [...new Set(mal)].slice(0, 8).join('; ') : ''}`
  );
}
if (va('suma')) {
  // las copas que suman golpes: cada una agrega lo suyo y nada más, también en espejo, con Teleport, en un mapa del creador y en la otra pantalla de una partida en línea
  const mal: string[] = [];
  let n = 0;
  const ic = CANCHAS.findIndex(c => c.hoyos.some(d => d.suma));
  const emboca = (p: Partida, a: Jugador, H: V3, tele: boolean) => {
    Object.assign(a, { golpes: 2, salio: true, reloj: 1e6 });
    if (tele) {
      a.poderes = ['teleport'];
      Object.assign(a.bola.p, { x: H.x, y: H.y + a.bola.r, z: H.z + 2 });
      if (!usarPoder(p, a, 0, { p: { ...H } })) {
        return false;
      }
    } else {
      Object.assign(a, { bola: nuevaBola({ x: H.x, y: H.y, z: H.z + 0.9 }), golpes: 1 });
      p.disparar(a, Math.PI / 2, 0.2);
    }

    corre(p, 3);
    return true;
  };

  for (const [h, d] of CANCHAS[ic].hoyos.entries()) {
    for (const esp of [false, true]) {
      for (let i = 0; i < 5; i++) {
        for (const tele of [false, true]) {
          const cola: AvisoRed[] = [];
          const [A, B] = [0, 1].map(e => {
            const p: Partida = new Partida(
              {
                modo: 'casual',
                canchas: [{ i: ic, espejo: esp }],
                turnos: false,
                jugadores: H(2).map((f, k) => ({ ...f, tipo: k === e ? 'humano' : 'remoto' }))
              },
              x => {
                if ('j' in x && p && p.propio(x.j) && x.a !== 'fisica' && !e) {
                  cola.push(JSON.parse(JSON.stringify(empacarAviso(x))));
                }
              },
              () => new Promise(() => {})
            );
            p.iniciarHoyo(0, h);
            p.empezar();
            return p;
          });
          const x = d.hoyos[i][0] * (esp ? -1 : 1);
          const C = A.m.hoyos.find(q => Math.abs(q.x - x) < 0.01)!;
          const a = A.jug[0];
          const q = `${h + 1}${esp ? ' en espejo' : ''} copa ${i}${tele ? ' con Teleport' : ''}`;
          cola.length = 0;
          n++;
          if (C.suma !== d.suma![i]) {
            mal.push(`${q}: dice +${C.suma}`);
          }

          if (!emboca(A, a, C, tele) || !a.embocada || a.golpes !== 2 + C.suma) {
            mal.push(`${q}: ${a.fase}, ${a.golpes} golpes`);
          }

          for (const m of cola) {
            recibirAviso(B, m);
          }

          if (!B.jug[0].embocada || B.jug[0].golpes !== a.golpes) {
            mal.push(`${q}, en línea: ${B.jug[0].golpes}`);
          }
        }
      }
    }
  }

  // en igualdad, los bots van a la del medio
  const m = compilar({
    nombre: 'x',
    par: 2,
    salida: [0, 1.5],
    hoyos: [
      [-1.6, 6],
      [0, 6],
      [1.6, 6]
    ],
    suma: [1, 0, 2],
    pisos: [{ p: [-4, 0, 4, 0, 4, 8, -4, 8], h: [0, 0, 0, 0] }]
  });
  let bien = 0;
  const N = 40;
  for (let k = 0; k < N; k++) {
    const b = nuevaBola(m.salida);
    const q = planear(m, b, {}, nuevoEntorno(0));
    const r = simular(m, b, Math.cos(q.ang), -Math.sin(q.ang), q.fuerza, {}, nuevoEntorno(0));
    if (r.fin === 'hoyo' && !copaCerca(m, r.b.p).suma) {
      bien++;
    }
  }

  if (m.hoyos[0].suma) {
    mal.push('la primera copa no es la que menos suma');
  }

  if (bien < N * 0.9) {
    mal.push(`los bots fueron a la del medio ${bien} de ${N}`);
  }

  const M2 = aDatos({
    nombre: 'x',
    par: 2,
    piezas: [
      { i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0, an: 9, la: 12 },
      { i: 2, t: 'salida', x: 0, v: -4, h: 0, g: 0 },
      { i: 3, t: 'hoyo', x: -2, v: 3, h: 0, g: 0, mas: 2 },
      { i: 4, t: 'hoyo', x: 2, v: 3, h: 0, g: 0 }
    ] as Pieza[]
  });
  if (
    compilar(M2)
      .hoyos.map(q => q.suma)
      .join() !== '0,2'
  ) {
    mal.push('el creador no guarda lo que suma cada copa');
  }

  ver(
    !mal.length,
    `copas que suman: ${n} embocadas en las cinco copas, derecho y en espejo, rodando y con Teleport, iguales en las dos pantallas; los bots eligen la del medio ${bien} de ${N}${mal.length ? ' | MAL ' + mal.length + ': ' + mal.slice(0, 6).join('; ') : ''}`
  );
}
if (va('caidas')) {
  // caerse no suma golpes: cuenta el tiro y nada más, y la pelota vuelve a donde estaba
  let n = 0;
  const mal: string[] = [];
  for (const [ic, c] of CANCHAS.entries()) {
    for (const h of c.hoyos.keys()) {
      const l: Aviso[] = [];
      const p = new Partida(
        { modo: 'casual', canchas: [{ i: ic, espejo: false }], turnos: false, jugadores: H(1) },
        a => l.push(a),
        () => new Promise(() => {})
      );
      p.iniciarHoyo(0, h);
      p.empezar();
      const j = p.jug[0];
      const en = { ...j.bola.p };
      if (!p.m.costados.some(q => !q.pared)) {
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
          t += F.DT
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

  ver(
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

  ver(tarde === 6, `caídas: la copa cuenta a cualquier altura del tiro (${tarde} de 6 tiros de 1 a 47 s)`);
}
if (va('cascada')) {
  // Cascada de la Suerte: después de la salida es todo bajada hasta las copas. Si hubiera un descanso antes, alcanzaría con frenar ahí y apuntarle al 0
  const mal: string[] = [];
  const res: string[] = [];
  for (const [i, d] of CANCHAS.find(c => c.id === 'cascada')!.hoyos.entries()) {
    const m = compilar(d);
    const alto = m.salida.y - 0.02;
    const copas = [0, 0, 0];
    let medio = 0;
    let bajan = 0;
    let cae = 0;
    const vf = m.hoyos[0].z;
    const N = 500;
    // tiros al azar desde la salida y pelotas soltadas en la última rampa
    for (let k = 0; k < N; k++) {
      const suelta = k % 2 > 0;
      const z = vf + 1.5 + Math.random() * 7;
      const x = (Math.random() - 0.5) * 7;
      const s = suelta ? { x, y: suelo(m, x, z), z } : m.salida;
      if (
        suelta &&
        m.cajas.some(c => {
          const [u, w] = enCaja(c, x, z);
          return Math.abs(u) < c.w / 2 + 0.25 && Math.abs(w) < c.d / 2 + 0.25;
        })
      ) {
        continue;
      }

      const b = nuevaBola(s);
      const e = nuevoEntorno(Math.random() * 20);
      const a = Math.PI / 2 + (Math.random() - 0.5) * 1.3;
      if (suelta) {
        empujar(b, 0, 0, 0);
      } else {
        golpear(b, Math.cos(a), -Math.sin(a), 0.25 + Math.random() * 0.75, {});
      }

      let r = 'rueda';
      let t = 0;
      while (r === 'rueda' && t < 60) {
        r = paso(m, b, e);
        e.t += F.DT;
        t += F.DT;
      }

      if (r === 'hoyo') {
        copas[copaCerca(m, b.p).suma]++;
        bajan++;
      } else if (r === 'caida') {
        cae++;
      } else if (suelo(m, b.p.x, b.p.z) < alto) {
        medio++;
        bajan++;
      }
    }

    if (medio > Math.max(3, bajan * 0.03)) {
      mal.push(`${i + 1}: ${medio} de ${bajan} quedaron antes de las copas`);
    }

    if (copas[0] > bajan * 0.45) {
      mal.push(`${i + 1}: caen demasiadas en el 0 (${copas[0]} de ${bajan})`);
    }

    if (cae > (bajan + cae) * 0.015 && !d.abiertos?.length && !d.enlaces?.length) {
      mal.push(`${i + 1}: ${cae} saltaron afuera`);
    }

    res.push(`${i + 1}: ${copas.join('/')} y ${medio} a mitad`);
  }

  ver(
    !mal.length,
    `cascada, copas 0/+1/+2 por hoyo: ${res.join(' · ')}${mal.length ? ' | MAL ' + mal.join('; ') : ''}`
  );
}
if (va('pasos')) {
  // bordes que llevan a otra isla: se sale con el mismo rumbo respecto del borde, la misma velocidad y del mismo lado; volviendo sobre los pasos se llega a donde se empezó
  const mal: string[] = [];
  let n = 0;
  const isla = (x: number, v: number): NonNullable<DatosHoyo['pisos']>[number] => ({
    p: [x - 6, v - 6, x + 6, v - 6, x + 6, v + 6, x - 6, v + 6],
    h: [0, 0, 0, 0]
  });
  const lado = (x: number, v: number, g: number, l: number) => {
    const a = (g * Math.PI) / 2;
    const c = Math.round(Math.cos(a));
    const s = Math.round(Math.sin(a));
    return [x + c * 6 - s * l, v + s * 6 + c * l, x + c * 6 + s * l, v + s * 6 - c * l];
  };

  for (const esp of [false, true]) {
    for (const ga of [0, 1, 2, 3]) {
      for (const gb of [0, 1, 2, 3]) {
        for (const rev of [false, true]) {
          for (const xl of [false, true]) {
            const A = lado(0, 6, ga, 3);
            const B0 = lado(30, 6, gb, 3);
            const B = rev ? [B0[2], B0[3], B0[0], B0[1]] : B0;
            const m = compilar(
              {
                nombre: 'x',
                par: 2,
                salida: [0, 6],
                hoyos: [[34, 10]],
                pisos: [isla(0, 6), isla(30, 6)],
                pasos: [[...A, ...B] as never]
              },
              esp
            );
            for (const d of [-0.3, 0, 0.3]) {
              const p = m.pasos[0];
              const q = m.pasos[p.par];
              const x = p.x - p.nx * 5;
              const z = p.z - p.nz * 5;
              const b = nuevaBola({ x, y: 0, z });
              const e = nuevoEntorno(0);
              const dx = p.nx * Math.cos(d) - p.nz * Math.sin(d);
              const dz = p.nz * Math.cos(d) + p.nx * Math.sin(d);
              let cr: { p: V3; q: V3 } | null = null;
              if (xl) {
                b.p.y += M.RXL - b.r;
                b.r = M.RXL;
              }

              golpear(b, dx, dz, 0.5, {});
              let v0 = 0;
              n++;
              for (let k = 0; k < 900 && !cr; k++) {
                v0 = Math.hypot(b.v.x, b.v.z);
                if (
                  paso(m, b, e, a => {
                    if (a.tipo === 'paso') {
                      cr = { p: a.p, q: a.q };
                    }
                  }) !== 'rueda'
                ) {
                  break;
                }
              }

              const c = cr as { p: V3; q: V3 } | null;
              const id = `${ga}→${gb}${rev ? ' al revés' : ''}${esp ? ' en espejo' : ''}${xl ? ' XL' : ''} a ${d}`;
              if (!c) {
                mal.push(id + ': no cruzó');
                continue;
              }

              const v = Math.hypot(b.v.x, b.v.z);
              const sale = Math.atan2(-(b.v.x * -q.nz + b.v.z * q.nx), -(b.v.x * q.nx + b.v.z * q.nz));
              const sp = (c.p.x - p.x) * p.tx + (c.p.z - p.z) * p.tz;
              const sq = (c.q.x - q.x) * q.tx + (c.q.z - q.z) * q.tz;
              if (Math.abs(v - v0) > 0.2) {
                mal.push(`${id}: ${v0.toFixed(1)} → ${v.toFixed(1)}`);
              }

              if (Math.abs(sale - d) > 0.02) {
                mal.push(`${id}: sale a ${sale.toFixed(2)}`);
              }

              if (Math.abs(sp + sq) > 0.02) {
                mal.push(`${id}: entra por ${sp.toFixed(2)} y sale por ${sq.toFixed(2)}`);
              }

              const [co, si] = giroPaso(q, p);
              const l = cruzar(q, p, sq, 0);
              const u = b.v.x * co - b.v.z * si;
              const w = b.v.x * si + b.v.z * co;
              if (Math.hypot(l.x - c.p.x, l.z - c.p.z) > 0.1 || Math.hypot(u / v - dx, w / v - dz) > 0.02) {
                mal.push(id + ': ida y vuelta no coincide');
              }
            }
          }
        }
      }
    }
  }

  ver(
    !mal.length,
    `pasos: ${n} cruces entre bordes en todas las direcciones, derecho, en espejo y XL, salen con el mismo rumbo, velocidad y lugar${mal.length ? ' | MAL ' + mal.length + ': ' + mal.slice(0, 6).join('; ') : ''}`
  );
  // en las canchas de verdad: tiros al azar encadenados. Nadie se cae por un borde pintado ni queda en un lugar sin salida
  const m2: string[] = [];
  const pasan = [0, 0];
  let tiros = 0;
  let caen = 0;
  let largo = 0;
  for (const { n: id, m } of todos.filter(q => q.m.pasos.length)) {
    for (const xl of [false, true]) {
      const sale = () => {
        const b = nuevaBola(m.salida);
        if (xl) {
          b.p.y += M.RXL - b.r;
          b.r = M.RXL;
        }

        return b;
      };

      let b = sale();
      for (let k = 0; k < 260; k++) {
        const q = copiaBola(b);
        const e = nuevoEntorno(Math.random() * 20);
        const a = Math.random() * 6.283;
        golpear(q, Math.cos(a), Math.sin(a), 0.15 + Math.random() * 0.85, {});
        let r = 'rueda';
        let x = q.p;
        let T = 0;
        tiros++;
        while (r === 'rueda') {
          x = { ...q.p };
          r = paso(m, q, e, v => {
            if (v.tipo === 'paso') {
              pasan[+xl]++;
            }
          });
          T += F.DT;
          if (T > 60) {
            break;
          }
        }

        largo = Math.max(largo, T);
        if (r === 'rueda') {
          m2.push(id + ' no termina');
        }

        if (r === 'afuera') {
          caen++;
          if (
            q.p.y < -1 &&
            m.pasos.some(
              p =>
                Math.abs((q.p.x - p.x) * p.tx + (q.p.z - p.z) * p.tz) < p.largo / 2 - 0.3 &&
                Math.abs((x.x - p.x) * p.nx + (x.z - p.z) * p.nz) < 0.6
            )
          ) {
            m2.push(`${id} se cayó por un borde pintado`);
          }
        }

        if (r === 'quieta') {
          acomodar(m, q);
          if (!(distNav(m.nav, q.p.x, q.p.z) < Infinity)) {
            m2.push(`${id} quedó sin salida en ${q.p.x.toFixed(1)}, ${q.p.z.toFixed(1)}`);
          }

          const h = copaCerca(m, q.p);
          b = Math.hypot(h.x - q.p.x, h.z - q.p.z) < 1 ? sale() : q;
        } else {
          b = sale();
        }
      }
    }
  }

  ver(
    !m2.length && Math.min(...pasan) > tiros * 0.06,
    `pasos: ${tiros} tiros en las islas, ${pasan[0]} cruces con la pelota común y ${pasan[1]} con la XL, ${caen} caídas afuera, el tiro más largo ${largo.toFixed(1)} s${m2.length ? ' | MAL ' + [...new Set(m2)].slice(0, 6).join('; ') : ''}`
  );
}
if (va('aceleradores')) {
  // un acelerador puesto en una rampa, o en el quiebre entre la rampa y lo plano, se apoya en el piso y empuja siguiendo la pendiente
  let peor = 0;
  let n = 0;
  let lejos = 0;
  let floja = 99;
  const mal: string[] = [];
  const P = (i: number, q: Partial<Pieza>) => ({ i, x: 0, v: 0, h: 0, g: 0, ...q }) as Pieza;
  for (const su of [-3, -1.2, -0.4, 0.4, 1.2, 3]) {
    for (const v of [0, -3, 3]) {
      for (const g of [0, 30, 45, 90, 180]) {
        const m = compilar(
          aDatos({
            nombre: 'rampa',
            par: 2,
            piezas: [
              P(1, { t: 'recto', v: -7, an: 9, la: 8 }),
              P(2, { t: 'recto', an: 9, la: 6, su }),
              P(3, { t: 'recto', v: 7, h: su, an: 9, la: 8 }),
              P(4, { t: 'salida', v: -10 }),
              P(5, { t: 'hoyo', v: 10 }),
              P(6, { t: 'impulso', v, g, la: 2.4, an: 1.8 })
            ]
          })
        );
        const q = m.impulsos[0];
        const e = `sube ${su}, en ${v}, a ${g}°`;
        n++;
        for (let l = -0.48; l <= 0.481; l += 0.08) {
          for (let w = -0.48; w <= 0.481; w += 0.16) {
            const [y] = enImpulso(q, l * q.largo, w * q.ancho);
            const a = l * q.largo;
            const b = w * q.ancho;
            const d = Math.abs(y - suelo(m, q.x + q.dx * a + q.dz * b, q.z + q.dz * a - q.dx * b));
            if (d > peor) {
              peor = d;
            }

            if (d > 0.06) {
              mal.push(`${e}: separado del piso ${d.toFixed(2)}`);
            }
          }
        }

        // una pelota que apenas entra tiene que salir rápido por donde apunta, sin despegar ni quedarse
        const b = nuevaBola({ x: q.x - q.dx * 1.1, y: enImpulso(q, -1.1, 0)[0], z: q.z - q.dz * 1.1 });
        const en = nuevoEntorno(0);
        golpear(b, q.dx, q.dz, 0.05, {});
        let toco = false;
        let vm = 0;
        for (let k = 0; k < 120; k++) {
          paso(m, b, en, a => {
            if (a.tipo === 'impulso') {
              toco = true;
            }
          });
          en.t += F.DT;
          const l = (b.p.x - q.x) * q.dx + (b.p.z - q.z) * q.dz;
          if (l > q.largo / 2) {
            break;
          }

          vm = Math.max(vm, (b.v.x * q.dx + b.v.z * q.dz) * Math.hypot(1, enImpulso(q, l, 0)[1]));
          lejos = Math.max(lejos, b.p.y - b.r - enImpulso(q, l, 0)[0]);
        }

        floja = Math.min(floja, vm);
        if (!toco) {
          mal.push(`${e}: no la tomó`);
        }

        if (vm < 12) {
          mal.push(`${e}: sale a ${vm.toFixed(1)}`);
        }
      }
    }
  }

  ver(
    !mal.length,
    `aceleradores en pendiente: ${n} casos, separados del piso ${peor.toFixed(3)} como mucho, y la pelota sale por lo menos a ${floja.toFixed(1)} sin levantarse más de ${lejos.toFixed(2)}${mal.length ? ': ' + [...new Set(mal)].slice(0, 6).join('; ') : ''}`
  );
}
