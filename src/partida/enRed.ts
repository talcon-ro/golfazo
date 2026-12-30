/* Partida en línea: lo que se manda, lo que llega y la foto para quien entra a mirar */

import type { V3 } from '../comun/tipos';
import type { IdPoder } from '../configuracion/poderes';
import { T_BLOQUE, T_TRABA } from '../configuracion/reglas';
import { copiaEntorno } from '../fisica/entorno';
import type { Evento } from '../fisica/tipos';
import { ajustarTamano, golpearPuesto, mudar, quedarSinTiempo } from './movimiento';
import type { Partida } from './partida';
import { aplicarPoder } from './poderes';
import type { Aviso, AvisoRed, Foto, Jugador, Lugar } from './tipos';

/* ---- red ---- */
export function empacarAviso(a: Aviso & { j: Jugador }): AvisoRed {
  const o = (a as { otro?: Jugador }).otro;
  return {
    ...a,
    j: a.j.i,
    ...(o ? { otro: o.i } : {}),
    s: { g: a.j.golpes, p: { ...a.j.bola.p }, po: [...a.j.poderes], ti: { ...a.j.tiro } }
  } as unknown as AvisoRed;
}
/** Aplica lo que hizo un jugador que se simula en otra computadora */
export function recibirAviso(partida: Partida, r: AvisoRed) {
  const j = partida.jug[r.j];
  if (
    !j ||
    partida.estado === 'finHoyo' ||
    (partida.propio(j) && r.a !== 'limite') ||
    (j.fase === 'listo' && r.a !== 'poder')
  ) {
    return;
  }

  if (r.a !== 'trabada') {
    j.traba = 0;
  }

  if ((!partida.propio(j) && j.fase !== 'listo') || r.a === 'poder') {
    if (j.fase !== 'listo') {
      j.golpes = r.s.g;
    }

    j.poderes = r.s.po;
    j.bola.p = { ...r.s.p };
  }

  const otro = r.otro === undefined ? undefined : partida.jug[r.otro];
  switch (r.a) {
    case 'golpe':
      j.fase = 'rueda';
      j.salio = true;
      j.empujado = false;
      j.tiro = r.s.ti;
      j.prox = {};
      break;
    case 'empuje':
      j.fase = 'rueda';
      j.empujado = j.salio = true;
      break;
    case 'quieta':
    case 'vuelve':
    case 'mudada':
      j.salio ||= r.a === 'mudada';
      j.fase = 'apunta';
      j.empujado = false;
      j.bola.v = { x: 0, y: 0, z: 0 };
      ajustarTamano(partida, j);
      break;
    case 'trabada':
      j.traba = T_TRABA;
      break;
    case 'suelta':
      j.traba = 0;
      j.tiro.super = j.prox.super = false;
      ajustarTamano(partida, j);
      break;
    case 'embocada':
      j.fase = 'listo';
      j.embocada = true;
      j.traba = 0;
      break;
    case 'caida':
      j.fase = 'cae';
      break;
    case 'limite':
      j.golpes = r.s.g;
      j.fase = 'listo';
      j.salio = false;
      break;
    case 'bloque': {
      const b = partida.bloques[r.i as number];
      if (b) {
        b.vuelve = T_BLOQUE;
      }

      break;
    }
    case 'fisica': {
      const e = r.e as Evento;
      if (e.tipo === 'puesto') {
        golpearPuesto(partida, j, e.id);
      }

      break;
    }
    case 'rompe':
      return; // ya se rompió al contar el golpe
    case 'poder': {
      if (r.robado && otro) {
        const k = otro.poderes.indexOf(r.robado as IdPoder);
        if (k >= 0) {
          otro.poderes.splice(k, 1);
        }
      }

      aplicarPoder(partida, j, r.id as IdPoder, {
        p: r.p as V3 | undefined,
        dir: r.dir as number | undefined,
        id: r.pid as number
      });
      if (r.id === 'teleport' || r.id === 'swap') {
        j.salio = true;
        ajustarTamano(partida, j);
      }

      if (r.id === 'rewind') {
        j.salio = j.golpes > 0;
      }

      if (r.id === 'swap' && otro) {
        recibirCanje(partida, otro, r.canje as Lugar);
      }

      break;
    }
  }

  partida.avisar({ ...r, j, otro } as unknown as Aviso);
}
/** Llegó por la red que alguien cambió de lugar con esta pelota. Si es de este equipo y mientras tanto tiró, ese tiro no cuenta: el cambio fue antes. Quien la simula avisa dónde quedó, y así todos ven lo mismo */
export function recibirCanje(partida: Partida, q: Jugador, l: Lugar) {
  if (q.fase === 'listo') {
    return;
  }

  if (!partida.propio(q)) {
    mudar(partida, q, l);
    return;
  }

  if (q.fase !== 'apunta' && !q.empujado) {
    q.golpes = Math.max(0, q.golpes - (q.fase === 'cae' ? 2 : 1));
    q.hist.pop();
  }

  mudar(partida, q, l);
  partida.avisar({ a: 'mudada', j: q });
}
/** Alguien se desconectó */
export function retirarJugador(partida: Partida, j: Jugador) {
  if (j.fase !== 'listo') {
    quedarSinTiempo(partida, j);
  }
}
export function fotoDeLaPartida(partida: Partida): Foto {
  return {
    iC: partida.iC,
    iH: partida.iH,
    nHoyo: partida.nHoyo,
    pares: partida.pares,
    en: copiaEntorno(partida.en),
    j: partida.jug.map(j => ({
      g: j.golpes,
      p: j.bola.p,
      po: j.poderes,
      f: j.fase,
      e: j.embocada,
      s: j.salio,
      t: j.tarjeta,
      r: j.reloj,
      x: j.prox,
      re: j.repele,
      us: j.usados,
      ca: j.caidas
    }))
  };
}
/** Pone la partida en el punto de una foto (quien entra a mirar) */
export function seguirDesdeFoto(partida: Partida, f: Foto) {
  partida.nHoyo = f.nHoyo;
  partida.pares = [...f.pares];
  partida.iniciarHoyo(f.iC, f.iH);
  partida.en = copiaEntorno(f.en);
  f.j.forEach((q, i) => {
    const j = partida.jug[i];
    Object.assign(j, {
      golpes: q.g,
      poderes: q.po,
      fase: q.f,
      embocada: q.e,
      salio: q.s,
      tarjeta: [...q.t],
      reloj: q.r,
      prox: { ...q.x },
      repele: q.re,
      usados: q.us,
      caidas: q.ca
    });
    j.bola.p = { ...q.p };
    ajustarTamano(partida, j);
  });
}
