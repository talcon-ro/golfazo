/* Partida en línea: lo que se manda, lo que llega y la foto para quien entra a mirar */

import type { V3 } from '../comun/tipos';
import type { IdPoder } from '../configuracion/poderes';
import { SEGUNDOS_SIN_CUBO, SEGUNDOS_TRABADA } from '../configuracion/reglas';
import { copiaEntorno } from '../fisica/entorno';
import type { Evento } from '../fisica/tipos';
import { cuentasDeFoto } from './cuentas';
import { ajustarTamano, golpearPuesto, mudar, quedarSinTiempo } from './movimiento';
import type { Partida } from './partida';
import { aplicarPoder } from './poderes';
import type { Aviso, AvisoRed, Foto, Jugador, Lugar } from './tipos';

/** Le agrega al aviso cómo quedó el jugador, y a los jugadores los pone por número */
export function empacarAviso(a: Aviso & { j: Jugador }): AvisoRed {
  const { j: jugador } = a;
  const { otro } = a as { otro?: Jugador };
  return {
    ...a,
    j: jugador.i,
    ...(otro ? { otro: otro.i } : {}),
    s: { g: jugador.golpes, p: { ...jugador.bola.p }, po: [...jugador.poderes], ti: { ...jugador.esteTiro } }
  } as unknown as AvisoRed;
}
/** Aplica lo que hizo un jugador que se simula en otra computadora */
export function recibirAviso(partida: Partida, r: AvisoRed) {
  const jugador = partida.jugadores[r.j];
  if (!jugador || !vieneAlCaso(partida, jugador, r)) {
    return;
  }

  if (r.a !== 'trabada') {
    jugador.quedaTrabada = 0;
  }

  copiarFoto(partida, jugador, r);
  const otro = r.otro === undefined ? undefined : partida.jugadores[r.otro];
  AL_RECIBIR[r.a]?.(partida, jugador, r, otro);
  // que un bumper se rompe ya se contó con el último golpe
  if (r.a !== 'rompe') {
    partida.avisar({ ...r, j: jugador, otro } as unknown as Aviso);
  }
}
/** De uno mismo solo se acepta que se acabó el tiempo, y de quien ya terminó, que usó un poder */
function vieneAlCaso(partida: Partida, jugador: Jugador, { a }: AvisoRed): boolean {
  if (partida.estado === 'finHoyo') {
    return false;
  }

  return (!partida.propio(jugador) || a === 'limite') && (jugador.fase !== 'listo' || a === 'poder');
}
/** Cada aviso trae cómo estaba el jugador: así todos ven lo mismo aunque se haya perdido alguno */
function copiarFoto(partida: Partida, jugador: Jugador, { a, s: foto }: AvisoRed) {
  const sigueJugando = jugador.fase !== 'listo';
  if (a !== 'poder' && (partida.propio(jugador) || !sigueJugando)) {
    return;
  }

  if (sigueJugando) {
    jugador.golpes = foto.g;
  }

  jugador.poderes = foto.po;
  jugador.bola.p = { ...foto.p };
}

type AlRecibir = (partida: Partida, jugador: Jugador, r: AvisoRed, otro?: Jugador) => void;
const AL_RECIBIR: Partial<Record<Aviso['a'], AlRecibir>> = {
  golpe: (_, jugador, r) => {
    jugador.fase = 'rueda';
    jugador.salio = true;
    jugador.empujado = false;
    jugador.esteTiro = r.s.ti;
    jugador.proximoTiro = {};
  },
  empuje: (_, jugador) => {
    jugador.fase = 'rueda';
    jugador.salio = true;
    jugador.empujado = true;
  },
  quieta: quedarQuieta,
  vuelve: quedarQuieta,
  mudada: (partida, jugador) => {
    jugador.salio = true;
    quedarQuieta(partida, jugador);
  },
  trabada: (_, jugador) => {
    jugador.quedaTrabada = SEGUNDOS_TRABADA;
  },
  suelta: (partida, jugador) => {
    jugador.esteTiro.super = false;
    jugador.proximoTiro.super = false;
    ajustarTamano(partida, jugador);
  },
  embocada: (_, jugador) => {
    jugador.fase = 'listo';
    jugador.embocada = true;
  },
  caida: (_, jugador) => {
    jugador.fase = 'cae';
  },
  limite: (_, jugador, r) => {
    jugador.golpes = r.s.g;
    jugador.fase = 'listo';
    jugador.salio = false;
  },
  bloque: ({ bloques }, _, { i }) => {
    const caja = bloques[i as number];
    if (caja) {
      caja.vuelve = SEGUNDOS_SIN_CUBO;
    }
  },
  fisica: (partida, jugador, { e: error }) => {
    const choque = error as Evento;
    if (choque.tipo === 'puesto') {
      golpearPuesto(partida, jugador, choque.id);
    }
  },
  poder: recibirPoder
};
function quedarQuieta(partida: Partida, jugador: Jugador) {
  jugador.fase = 'apunta';
  jugador.empujado = false;
  jugador.bola.v = { x: 0, y: 0, z: 0 };
  ajustarTamano(partida, jugador);
}
function recibirPoder(partida: Partida, jugador: Jugador, r: AvisoRed, otro?: Jugador) {
  const id = r.id as IdPoder;
  if (r.robado && otro) {
    const casillero = otro.poderes.indexOf(r.robado as IdPoder);
    if (casillero >= 0) {
      otro.poderes.splice(casillero, 1);
    }
  }

  aplicarPoder(partida, jugador, id, {
    p: r.p as V3 | undefined,
    dir: r.dir as number | undefined,
    id: r.pid as number
  });
  if (id === 'teleport' || id === 'swap') {
    jugador.salio = true;
    ajustarTamano(partida, jugador);
  }

  if (id === 'rewind') {
    jugador.salio = jugador.golpes > 0;
  }

  if (id === 'swap' && otro) {
    recibirCanje(partida, otro, r.canje as Lugar);
  }
}
/** Llegó por la red que alguien cambió de lugar con esta pelota. Si es de este equipo y mientras tanto tiró, ese tiro no
 * cuenta: el cambio fue antes. Quien la simula avisa dónde quedó, y así todos ven lo mismo */
export function recibirCanje(partida: Partida, jugador: Jugador, l: Lugar) {
  if (jugador.fase === 'listo') {
    return;
  }

  if (!partida.propio(jugador)) {
    mudar(partida, jugador, l);
    return;
  }

  if (jugador.fase !== 'apunta' && !jugador.empujado) {
    jugador.golpes = Math.max(0, jugador.golpes - (jugador.fase === 'cae' ? 2 : 1));
    jugador.historia.pop();
  }

  mudar(partida, jugador, l);
  partida.avisar({ a: 'mudada', j: jugador });
}
/** Alguien se desconectó */
export function retirarJugador(partida: Partida, jugador: Jugador) {
  if (jugador.fase !== 'listo') {
    quedarSinTiempo(partida, jugador);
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
    j: partida.jugadores.map(jugador => ({
      g: jugador.golpes,
      p: jugador.bola.p,
      po: jugador.poderes,
      f: jugador.fase,
      e: jugador.embocada,
      s: jugador.salio,
      t: jugador.tarjeta,
      r: jugador.reloj,
      x: jugador.proximoTiro,
      re: jugador.quedaUnlovaball,
      us: jugador.cuentas.usados,
      ca: jugador.cuentas.caidas,
      cu: { ...jugador.cuentas }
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
    const jugador = partida.jugadores[i];
    Object.assign(jugador, {
      golpes: q.g,
      poderes: q.po,
      fase: q.f,
      embocada: q.e,
      salio: q.s,
      tarjeta: [...q.t],
      reloj: q.r,
      proximoTiro: { ...q.x },
      quedaUnlovaball: q.re,
      cuentas: cuentasDeFoto(q)
    } satisfies Partial<Jugador>);
    jugador.bola.p = { ...q.p };
    ajustarTamano(partida, jugador);
  });
}
