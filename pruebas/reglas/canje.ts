/* Swap Places: las dos pelotas cambian de lugar, también en línea y con demora */

import { CANCHAS } from '../../src/canchas/indice';
import type { V3 } from '../../src/comun/tipos';
import { FISICA } from '../../src/configuracion/fisica';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { nuevaBola } from '../../src/fisica/bola';
import { acomodar } from '../../src/fisica/lugares';
import { distNav } from '../../src/mundo/navegar';
import { suelo } from '../../src/mundo/suelo';
import { empacarAviso, recibirAviso } from '../../src/partida/enRed';
import { Partida } from '../../src/partida/partida';
import { motivoNoUsar, usarPoder } from '../../src/partida/poderes';
import type { AvisoRed, Jugador } from '../../src/partida/tipos';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { correr, jugadores, partidaNueva } from '../comun/partida';
import { enPlena } from '../comun/rampas';
import '../comun/azar';

const pie = (j: Jugador) => [j.bola.p.x, j.bola.p.y - j.bola.r, j.bola.p.z];
const junto = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.02;
const azarLibre = (partida: Partida, j: Jugador) => {
  const c = partida.mundo.caja;
  let q;
  do {
    q = { x: c.x0 + Math.random() * (c.x1 - c.x0), y: 0, z: c.z0 + Math.random() * (c.z1 - c.z0) };
  } while (Math.hypot(j.bola.p.x - q.x, j.bola.p.z - q.z) > 1e9 || !libre(partida, q));

  return q;
};

const libre = (partida: Partida, q: V3) => {
  const y = suelo(partida.mundo, q.x, q.z);
  const bola = nuevaBola({ ...q, y });
  if (
    !!Number.isNaN(y) ||
    !(distNav(partida.mundo.nav, q.x, q.z) < Infinity) ||
    partida.mundo.hoyos.some(h => Math.hypot(h.x - q.x, h.z - q.z) < 1)
  ) {
    return false;
  }

  return !acomodar(partida.mundo, bola) && !enPlena(partida.mundo, q.x, q.z);
};

const poner = (partida: Partida, j: Jugador) => {
  const q = azarLibre(partida, j);
  j.bola = nuevaBola({ ...q, y: suelo(partida.mundo, q.x, q.z) }, j.i);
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
        const { p, l } = partidaNueva(3, { c, h, turnos: k % 2 === 1 });
        const [a, b] = p.jugadores;
        for (const j of p.jugadores) {
          poner(p, j);
        }

        if (p.config.turnos) {
          p.turno = a;
        }

        a.golpes = 3;
        b.golpes = 1;
        a.poderes = ['ice', 'swap'];
        if (k === 2) {
          b.proximoTiro.super = true;
          b.bola.r = MEDIDAS.RADIO_SUPER_SIZE;
          b.bola.p.y += MEDIDAS.RADIO_SUPER_SIZE - MEDIDAS.RADIO_PELOTA;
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
          !l.some(aviso => aviso.a === 'poder' && aviso.id === 'swap' && aviso.otro === b) ||
          (k === 2 && b.bola.r !== MEDIDAS.RADIO_SUPER_SIZE)
        ) {
          mal.push(`${CANCHAS[c].id} ${h + 1}/${k}`);
        }

        if (p.mundo.moviles.length || p.mundo.aspas.length) {
          continue;
        }

        correr(p, 1.5);
        if (!junto(pie(a), B)) {
          mal.push(`${CANCHAS[c].id} ${h + 1}/${k} se movió`);
        }
      }
    }
  }

  comprobar(
    !mal.length,
    `Swap Places: ${n} cambios en los ${HOYOS.length} hoyos, ${mal.length} mal${mal.length ? ': ' + mal.slice(0, 8).join('; ') : ''}`
  );
}

{
  // con quién no se puede: rodando, embocada, sin salir todavía o uno mismo. No se gasta
  const { p } = partidaNueva(2);
  const [a, b] = p.jugadores;
  for (const j of p.jugadores) {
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
  comprobar(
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
      const partida: Partida = new Partida(
        {
          modo: 'casual',
          canchas: [{ i: c, espejo: false }],
          turnos: false,
          jugadores: jugadores(3).map((f, i) => ({ ...f, tipo: i === e ? 'humano' : 'remoto' }))
        },
        aviso => {
          if ('j' in aviso && partida && partida.propio(aviso.j) && aviso.a !== 'fisica') {
            const m = JSON.parse(JSON.stringify(empacarAviso(aviso))) as AvisoRed;
            for (let o = 0; o < 3; o++) {
              if (o !== e) {
                cola.push({ t: t + (e === 0 || o === 0 ? lag : lag * 2), a: o, m });
              }
            }
          }
        },
        () => new Promise(() => {})
      );
      P.push(partida);
    }

    for (const partida of P) {
      partida.iniciarHoyo(0, h);
      partida.empezar();
    }

    cola.length = 0;
    const sit = [0, 1, 2].map(() => azarLibre(P[0], P[0].jugadores[0]));
    for (const partida of P) {
      partida.jugadores.forEach((j, i) => {
        j.bola = nuevaBola({ ...sit[i], y: suelo(partida.mundo, sit[i].x, sit[i].z) }, i);
        j.salio = true;
        j.reloj = 1e6;
        j.golpes = 2;
      });
    }

    const anda = (s: number) => {
      for (let i = 0; i < s / FISICA.PASO; i++) {
        t += FISICA.PASO;
        for (const partida of P) {
          partida.paso();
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
    const A = P[e].jugadores[e];
    const B = P[o].jugadores[o];
    A.poderes = ['swap'];
    if (k % 2) {
      tarde++;
      P[o].disparar(B, Math.random() * 6.28, 0.5);
    }

    if (k % 7 === 0) {
      dobles++;
      B.poderes = ['swap'];
    }

    if (!usarPoder(P[e], A, 0, { otro: P[e].jugadores[o] })) {
      mal++;
      continue;
    }

    if (k % 7 === 0 && B.fase === 'apunta') {
      usarPoder(P[o], B, 0, { otro: P[o].jugadores[k % 14 ? e : (o + 1) % 3] });
    }

    anda(1.2);
    const f = P.map(partida =>
      partida.jugadores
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
    if (new Set(f).size > 1 && !P[0].mundo.moviles.length && !P[0].mundo.aspas.length) {
      mal++;
      if (mal < 4) {
        console.log('  ', c, h, k, '\n   ' + f.join('\n   '));
      }
    }
  }

  comprobar(
    !mal,
    `Swap Places en línea: ${N} cambios con demora, ${tarde} con el rival tirando a la vez y ${dobles} cruzados; ${mal} partidas distintas entre equipos`
  );
}
