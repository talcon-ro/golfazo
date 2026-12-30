/* Teleport vale adentro del hoyo: cae al centro, emboca y no suma golpes; una XL queda trabada hasta
   achicarse; con un bumper encima, no */

import { CANCHAS } from '../../src/canchas/indice';
import { MEDIDAS } from '../../src/configuracion/medidas';
import { SEGUNDOS_TRABADA } from '../../src/configuracion/reglas';
import { empacarAviso, recibirAviso } from '../../src/partida/enRed';
import { apuntarLugar, motivoNoLugar } from '../../src/partida/lugares';
import { Partida } from '../../src/partida/partida';
import { aplicarPoder, usarPoder } from '../../src/partida/poderes';
import type { AvisoRed } from '../../src/partida/tipos';
import { comprobar } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import { correr, jugadores, partidaNueva } from '../comun/partida';
import '../comun/azar';

let n = 0;
const mal: string[] = [];
for (const [c, C] of CANCHAS.entries()) {
  for (let h = 0; h < C.hoyos.length; h++) {
    for (let k = 0; k < 6; k++) {
      const { p, l } = partidaNueva(2, { c, h, turnos: k === 1 });
      const a = p.jugadores[0];
      const H0 = p.mundo.hoyos[0];
      const g = k ? 3 : 0;
      const q = `${C.id} ${h + 1}/${k}`;
      p.jugadores[1].reloj = a.reloj = 1e6;
      if (p.config.turnos) {
        p.turno = a;
      }

      a.golpes = g;
      a.salio = true;
      a.poderes = ['teleport'];
      if (k === 2) {
        a.proximoTiro.super = true;
        a.bola.r = MEDIDAS.RADIO_SUPER_SIZE;
      }

      if (k === 3) {
        a.proximoTiro.fun = true;
        aplicarPoder(p, p.jugadores[1], 'fun');
        correr(p, 0.1);
      }

      const an = Math.random() * 6.283;
      const d = Math.random() * (MEDIDAS.RADIO_HOYO + 0.04);
      const x = H0.x + Math.cos(an) * d;
      const z = H0.z + Math.sin(an) * d;
      Object.assign(a.bola.p, { x: H0.x + 3, y: H0.y + a.bola.r, z: H0.z + 2 });
      n++;
      if (k === 4) {
        p.entorno.puestos.push({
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
        correr(p, 1);
        if (a.embocada || !(a.quedaTrabada > 0)) {
          mal.push(`${q} la XL no quedó trabada`);
        }

        correr(p, SEGUNDOS_TRABADA + 2);
      } else {
        correr(p, 2);
      }

      if (
        !a.embocada ||
        a.golpes !== Math.max(1, g) ||
        a.poderes.length ||
        !l.some(aviso => aviso.a === 'embocada')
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
    const partida: Partida = new Partida(
      {
        modo: 'casual',
        canchas: [{ i: 0, espejo: false }],
        turnos: false,
        jugadores: jugadores(2).map((f, i) => ({ ...f, tipo: i === e ? 'humano' : 'remoto' }))
      },
      aviso => {
        if ('j' in aviso && partida && partida.propio(aviso.j) && aviso.a !== 'fisica' && !e) {
          cola.push(JSON.parse(JSON.stringify(empacarAviso(aviso))));
        }
      },
      () => new Promise(() => {})
    );
    return partida;
  });
  for (const partida of [A, B]) {
    partida.iniciarHoyo(0, 0);
    partida.empezar();
    for (const j of partida.jugadores) {
      j.reloj = 1e6;
      j.golpes = 2;
      j.salio = true;
    }
  }

  const a = A.jugadores[0];
  const H0 = A.mundo.hoyos[0];
  a.poderes = ['teleport'];
  Object.assign(a.bola.p, { x: H0.x + 2, y: H0.y + a.bola.r, z: H0.z });
  cola.length = 0;
  const ok = usarPoder(A, a, 0, { p: { ...H0 } });
  correr(A, 2);
  for (const m of cola) {
    recibirAviso(B, m);
  }

  correr(B, 1);
  n++;
  if (!ok || !B.jugadores[0].embocada || B.jugadores[0].golpes !== 2 || B.jugadores[0].poderes.length) {
    mal.push(`en línea: ${B.jugadores[0].fase}, golpes ${B.jugadores[0].golpes}`);
  }
}

comprobar(
  !mal.length,
  `Teleport al hoyo: ${n} casos en los ${HOYOS.length} hoyos, ${mal.length} mal${mal.length ? ': ' + mal.slice(0, 8).join('; ') : ''}`
);
