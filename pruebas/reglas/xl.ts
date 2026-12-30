/* Super Size: no entra en el hoyo. Se traba en la boca, espera a que se le vaya el efecto, se achica y recién
   ahí cae y cuenta, sin sumar golpes */

import { CANCHAS } from '../../src/canchas/indice';
import { FISICA } from '../../src/configuracion/fisica';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { SEGUNDOS_TRABADA } from '../../src/configuracion/reglas';
import { nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { acomodar } from '../../src/fisica/lugares';
import { simular } from '../../src/fisica/simular';
import { distNav } from '../../src/mundo/navegar';
import { copaCerca, suelo } from '../../src/mundo/suelo';
import { empacarAviso, recibirAviso } from '../../src/partida/enRed';
import { ajustarTamano } from '../../src/partida/movimiento';
import { Partida } from '../../src/partida/partida';
import type { AvisoRed, Jugador } from '../../src/partida/tipos';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { jugadores, partidaNueva } from '../comun/partida';
import { enPlena } from '../comun/rampas';
import '../comun/azar';

const mal: string[] = [];
const sin: string[] = [];
let traban = 0;
let menos = 9;
let mas = 0;
/** Super Size, justo arriba de la copa y sin meterse */
function estaApoyadaEnLaBoca({ mundo }: Partida, { bola }: Jugador): boolean {
  const copa = copaCerca(mundo, bola.p);
  const alCostado = Math.hypot(bola.p.x - copa.x, bola.p.z - copa.z);
  return bola.r > MEDIDAS.RADIO_HOYO && alCostado <= 0.3 && bola.p.y - copa.y >= 0.1;
}
CANCHAS.forEach((c, ic) =>
  c.hoyos.forEach((_, ih) => {
    let aca = 0;
    for (let k = 0; k < 24 && aca < 3; k++) {
      const { p, l } = partidaNueva(1, { c: ic, h: ih });
      const j = p.jugadores[0];
      const h = p.mundo.hoyos[0];
      const a = k * 2.4;
      const d = 1.3 + (k % 3) * 0.4;
      const x = h.x + Math.cos(a) * d;
      const z = h.z + Math.sin(a) * d;
      const y = suelo(p.mundo, x, z);
      const n = `${c.id} ${ih + 1}`;
      if (
        Number.isNaN(y) ||
        Math.abs(y - h.y) > (enPlena(p.mundo, x, z) ? 0.5 : 0.1) ||
        copaCerca(p.mundo, { x, z }) !== h ||
        !(distNav(p.mundo.nav, x, z) < Infinity)
      ) {
        continue;
      }

      const bola = nuevaBola({ x, y, z });
      if (acomodar(p.mundo, bola)) {
        continue;
      }

      p.entorno.t = k * 1.7;
      Object.assign(j, { bola, salio: true, reloj: 1e6, golpes: 2 });
      j.proximoTiro.super = true;
      ajustarTamano(p, j);
      if (j.bola.r <= MEDIDAS.RADIO_HOYO) {
        mal.push(`${n}: no creció`);
      }

      p.disparar(j, Math.atan2(-(h.z - j.bola.p.z), h.x - j.bola.p.x), 0.26);
      let t = 0;
      let t0 = -1;
      for (let i = 0; i < 9 / FISICA.PASO && j.fase !== 'listo' && j.fase !== 'apunta'; i++) {
        p.paso();
        t += FISICA.PASO;
        const q = l.splice(0).map(aviso => aviso.a);
        if (q.includes('trabada')) {
          if (t0 >= 0) {
            mal.push(`${n}: se trabó dos veces`);
          }

          t0 = t;
          if (!estaApoyadaEnLaBoca(p, j)) {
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

          if (j.bola.r !== MEDIDAS.RADIO_PELOTA) {
            mal.push(`${n}: cayó sin achicarse`);
          }
        }
      }

      if (t0 >= 0) {
        traban++;
        aca++;
        if (j.fase !== 'listo' || !j.embocada || j.golpes !== 3 + copaCerca(p.mundo, j.bola.p).suma) {
          mal.push(`${n}: ${j.fase} con ${j.golpes} golpes`);
        }
      }
    }

    if (!aca) {
      sin.push(`${c.id} ${ih + 1}`);
    }
  })
);
comprobar(
  !mal.length && !sin.length && menos >= SEGUNDOS_TRABADA && mas < SEGUNDOS_TRABADA + 0.3,
  `Super Size: ${traban} pelotas trabadas en la boca de los ${HOYOS.length} hoyos; todas caen entre ${menos.toFixed(2)} y ${mas.toFixed(2)} s después, sin sumar golpes${sin.length ? '; en ningún tiro se trabó: ' + sin.join(', ') : ''}${mal.length ? ' | MAL: ' + mal.slice(0, 6).join('; ') : ''}`
);
// tirada a cualquier lado: ni se trepa a las paredes ni termina en un lugar imposible (a fondo en las lomas de Neón puede volar, como cualquier pelota)
let n = 0;
let raras = 0;
let afuera = 0;
const donde = new Map<string, number>();
for (const { n: q, m } of HOYOS) {
  for (let i = 0; i < 40; i++) {
    const bola = nuevaBola(m.salida);
    bola.p.y += MEDIDAS.RADIO_SUPER_SIZE - bola.r;
    bola.r = MEDIDAS.RADIO_SUPER_SIZE;
    const a = Math.random() * 6.283;
    const r = simular(
      m,
      bola,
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

    if (r.fin === 'caida' && !m.costados.some(costado => !costado.pared)) {
      afuera++;
      donde.set(q, (donde.get(q) ?? 0) + 1);
    }
  }
}

comprobar(
  !raras && afuera <= n * 0.003,
  `Super Size: ${n} tiros a cualquier lado, ${raras} sin terminar y ${afuera} por arriba de una pared${afuera ? ' (' + [...donde].map(d => d.join(' ')).join(', ') + ')' : ''}`
);
{
  // en red: las demás pantallas también la ven achicarse y caer
  const P: Partida[] = [];
  const visto: string[] = [];
  for (let e = 0; e < 2; e++) {
    const partida: Partida = new Partida(
      {
        modo: 'casual',
        canchas: [{ i: 0, espejo: false }],
        turnos: false,
        jugadores: jugadores(2).map((f, i) => ({ ...f, tipo: i === e ? 'humano' : 'remoto' }))
      },
      aviso => {
        if (e && 'j' in aviso && aviso.j.i === 0) {
          visto.push(aviso.a);
        }

        if (!e && 'j' in aviso && partida && partida.propio(aviso.j) && P[1]) {
          recibirAviso(P[1], JSON.parse(JSON.stringify(empacarAviso(aviso))) as AvisoRed);
        }
      },
      () => new Promise(() => {})
    );
    P.push(partida);
  }

  for (const partida of P) {
    partida.iniciarHoyo(0, 0);
    partida.empezar();
  }

  const j = P[0].jugadores[0];
  const r = P[1].jugadores[0];
  const h = P[0].mundo.hoyos[0];
  Object.assign(j, { bola: nuevaBola({ x: h.x, y: h.y, z: h.z + 1.5 }), salio: true, reloj: 1e6 });
  j.proximoTiro.super = true;
  ajustarTamano(P[0], j);
  P[0].disparar(j, Math.PI / 2, 0.24);
  let grande = false;
  for (let i = 0; i < 9 / FISICA.PASO && j.fase !== 'listo'; i++) {
    P[0].paso();
    P[1].paso();
    if (r.quedaTrabada > 0 && r.esteTiro.super) {
      grande = true;
    }
  }

  comprobar(
    grande &&
      r.fase === 'listo' &&
      r.embocada &&
      r.bola.r === MEDIDAS.RADIO_PELOTA &&
      r.golpes === j.golpes &&
      visto.indexOf('trabada') < visto.indexOf('suelta') &&
      visto.indexOf('suelta') < visto.indexOf('embocada'),
    `Super Size en red: la otra pantalla vio ${visto.filter(a => a !== 'fisica').join(', ')}`
  );
}
