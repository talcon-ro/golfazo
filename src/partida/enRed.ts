/* Partida en línea: lo que se manda, lo que llega y la foto para quien entra a mirar */

import type { V3 } from '../comun/tipos';
import type { IdPoder } from '../configuracion/poderes';
import { SEGUNDOS_SIN_CUBO, SEGUNDOS_TRABADA } from '../configuracion/reglas';
import { copiaEntorno } from '../fisica/entorno';
import type { Evento } from '../fisica/tipos';
import { ajustarTamano, golpearPuesto, mudar, quedarSinTiempo } from './movimiento';
import type { Partida } from './partida';
import { aplicarPoder } from './poderes';
import type { Aviso, AvisoRed, Foto, Jugador, Lugar } from './tipos';

/** Le agrega al aviso cómo quedó el jugador, y a los jugadores los pone por número */
export function empacarAviso(a: Aviso & { j: Jugador }): AvisoRed {
  const { j } = a;
  const { otro } = a as { otro?: Jugador };
  return {
    ...a,
    j: j.i,
    ...(otro ? { otro: otro.i } : {}),
    s: { g: j.golpes, p: { ...j.bola.p }, po: [...j.poderes], ti: { ...j.esteTiro } }
  } as unknown as AvisoRed;
}
/** Aplica lo que hizo un jugador que se simula en otra computadora */
export function recibirAviso(partida: Partida, r: AvisoRed) {
  const j = partida.jugadores[r.j];
  if (!j || !vieneAlCaso(partida, j, r)) {
    return;
  }

  if (r.a !== 'trabada') {
    j.quedaTrabada = 0;
  }

  copiarFoto(partida, j, r);
  const otro = r.otro === undefined ? undefined : partida.jugadores[r.otro];
  AL_RECIBIR[r.a]?.(partida, j, r, otro);
  // que un bumper se rompe ya se contó con el último golpe
  if (r.a !== 'rompe') {
    partida.avisar({ ...r, j, otro } as unknown as Aviso);
  }
}
/** De uno mismo solo se acepta que se acabó el tiempo, y de quien ya terminó, que usó un poder */
function vieneAlCaso(partida: Partida, j: Jugador, { a }: AvisoRed): boolean {
  if (partida.estado === 'finHoyo') {
    return false;
  }

  return (!partida.propio(j) || a === 'limite') && (j.fase !== 'listo' || a === 'poder');
}
/** Cada aviso trae cómo estaba el jugador: así todos ven lo mismo aunque se haya perdido alguno */
function copiarFoto(partida: Partida, j: Jugador, { a, s: foto }: AvisoRed) {
  const sigueJugando = j.fase !== 'listo';
  if (a !== 'poder' && (partida.propio(j) || !sigueJugando)) {
    return;
  }

  if (sigueJugando) {
    j.golpes = foto.g;
  }

  j.poderes = foto.po;
  j.bola.p = { ...foto.p };
}

type AlRecibir = (partida: Partida, j: Jugador, r: AvisoRed, otro?: Jugador) => void;
const AL_RECIBIR: Partial<Record<Aviso['a'], AlRecibir>> = {
  golpe: (_, j, r) => {
    j.fase = 'rueda';
    j.salio = true;
    j.empujado = false;
    j.esteTiro = r.s.ti;
    j.proximoTiro = {};
  },
  empuje: (_, j) => {
    j.fase = 'rueda';
    j.salio = true;
    j.empujado = true;
  },
  quieta: quedarQuieta,
  vuelve: quedarQuieta,
  mudada: (partida, j) => {
    j.salio = true;
    quedarQuieta(partida, j);
  },
  trabada: (_, j) => {
    j.quedaTrabada = SEGUNDOS_TRABADA;
  },
  suelta: (partida, j) => {
    j.esteTiro.super = false;
    j.proximoTiro.super = false;
    ajustarTamano(partida, j);
  },
  embocada: (_, j) => {
    j.fase = 'listo';
    j.embocada = true;
  },
  caida: (_, j) => {
    j.fase = 'cae';
  },
  limite: (_, j, r) => {
    j.golpes = r.s.g;
    j.fase = 'listo';
    j.salio = false;
  },
  bloque: ({ bloques }, _, { i }) => {
    const caja = bloques[i as number];
    if (caja) {
      caja.vuelve = SEGUNDOS_SIN_CUBO;
    }
  },
  fisica: (partida, j, { e }) => {
    const choque = e as Evento;
    if (choque.tipo === 'puesto') {
      golpearPuesto(partida, j, choque.id);
    }
  },
  poder: recibirPoder
};
function quedarQuieta(partida: Partida, j: Jugador) {
  j.fase = 'apunta';
  j.empujado = false;
  j.bola.v = { x: 0, y: 0, z: 0 };
  ajustarTamano(partida, j);
}
function recibirPoder(partida: Partida, j: Jugador, r: AvisoRed, otro?: Jugador) {
  const id = r.id as IdPoder;
  if (r.robado && otro) {
    const casillero = otro.poderes.indexOf(r.robado as IdPoder);
    if (casillero >= 0) {
      otro.poderes.splice(casillero, 1);
    }
  }

  aplicarPoder(partida, j, id, {
    p: r.p as V3 | undefined,
    dir: r.dir as number | undefined,
    id: r.pid as number
  });
  if (id === 'teleport' || id === 'swap') {
    j.salio = true;
    ajustarTamano(partida, j);
  }

  if (id === 'rewind') {
    j.salio = j.golpes > 0;
  }

  if (id === 'swap' && otro) {
    recibirCanje(partida, otro, r.canje as Lugar);
  }
}
/** Llegó por la red que alguien cambió de lugar con esta pelota. Si es de este equipo y mientras tanto tiró, ese tiro no
 * cuenta: el cambio fue antes. Quien la simula avisa dónde quedó, y así todos ven lo mismo */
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
    q.historia.pop();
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
/** Cómo está la partida en este momento, para quien entra tarde a mirar */
export function fotoDeLaPartida(partida: Partida): Foto {
  return {
    iC: partida.iCancha,
    iH: partida.iHoyo,
    nHoyo: partida.hoyosPasados,
    pares: partida.pares,
    en: copiaEntorno(partida.entorno),
    j: partida.jugadores.map(j => ({
      g: j.golpes,
      p: j.bola.p,
      po: j.poderes,
      f: j.fase,
      e: j.embocada,
      s: j.salio,
      t: j.tarjeta,
      r: j.reloj,
      x: j.proximoTiro,
      re: j.quedaUnlovaball,
      us: j.usados,
      ca: j.caidas
    }))
  };
}
/** Pone la partida en el punto de una foto (quien entra a mirar) */
export function seguirDesdeFoto(partida: Partida, f: Foto) {
  partida.hoyosPasados = f.nHoyo;
  partida.pares = [...f.pares];
  partida.iniciarHoyo(f.iC, f.iH);
  partida.entorno = copiaEntorno(f.en);
  f.j.forEach((q, i) => {
    const j = partida.jugadores[i];
    Object.assign(j, {
      golpes: q.g,
      poderes: q.po,
      fase: q.f,
      embocada: q.e,
      salio: q.s,
      tarjeta: [...q.t],
      reloj: q.r,
      proximoTiro: { ...q.x },
      quedaUnlovaball: q.re,
      usados: q.us,
      caidas: q.ca
    } satisfies Partial<Jugador>);
    j.bola.p = { ...q.p };
    ajustarTamano(partida, j);
  });
}
