/* El guardián de cada hoyo y su escudo.

   El guardián funciona como la torre de un MOBA: elige un blanco y le dispara hasta que se va de su círculo o se queda sin
   vida, y recién ahí elige otro. Por eso conviene entrar atrás de las bochitas propias. Pero si golpeás al dueño adentro
   del círculo, te apunta a vos. Mientras está en pie el hoyo no se puede tocar; cuando cae, el escudo se abre un rato */

import { ESCUDO, GUARDIAN, PREMIOS, TIEMPOS } from '../configuracion/ultimoHoyo';
import type { V3 } from '../comun/tipos';
import type { Escudo } from '../fisica/defensas';
import { enLaCancha, estaCon, golpeAlGuardian } from './luchador';
import { lastimar } from './corazones';
import type { Bochita, Luchador } from './tipos';
import type { UltimoHoyo } from './ultimoHoyo';

export const guardianEnPie = ({ guardian, eliminado }: Luchador) => !eliminado && guardian.caido <= 0;
/** ¿Está adentro del círculo que vigila el guardián de este jugador? */
export const enElCirculo = ({ base: { guardian } }: Luchador, p: V3) =>
  Math.hypot(guardian.x - p.x, guardian.z - p.z) < GUARDIAN.ALCANCE;

/* ---------- lo que choca la pelota ---------- */

/** Pone en la cancha los guardianes que están en pie y los escudos como están ahora */
export function ponerDefensas(partida: UltimoHoyo) {
  const { entorno, luchadores, vivos } = partida;
  const atraen = entorno.t >= TIEMPOS.SIN_DEFENSAS ? vivos : [];
  entorno.defensas = {
    columnas: luchadores
      .filter(guardianEnPie)
      .map(({ base, jugador }) => ({ ...base.guardian, de: jugador.i, radio: GUARDIAN.RADIO })),
    escudos: luchadores.map(luchador => escudoDe(luchador, entorno.t)),
    atraen: atraen.map(({ base: { hoyo }, jugador }) => ({ x: hoyo.x, z: hoyo.z, de: jugador.i }))
  };
}
function escudoDe(luchador: Luchador, t: number): Escudo {
  const { base, jugador } = luchador;
  return {
    ...base.hoyo,
    de: jugador.i,
    radio: ESCUDO.RADIO,
    grosor: ESCUDO.GROSOR,
    hueco: huecoDe(luchador, t),
    giro: ESCUDO.GIRO,
    // cada uno arranca mirando para su propio lado: así ninguna esquina tiene ventaja
    fase: Math.atan2(-base.hoyo.z, base.hoyo.x)
  };
}
/** Cuánto está abierto: nada mientras el guardián está en pie, un hueco cuando cae, y cada vez más en la recta final */
export function huecoDe(luchador: Luchador, t: number): number {
  if (luchador.eliminado || t < luchador.cerradoHasta) {
    return 0;
  }

  const { RECTA_FINAL, SIN_DEFENSAS } = TIEMPOS;
  const avance = Math.max(0, Math.min(1, (t - RECTA_FINAL) / (SIN_DEFENSAS - RECTA_FINAL)));
  const minimo = guardianEnPie(luchador) ? 0 : ESCUDO.HUECO;
  return Math.max(minimo, Math.PI * avance);
}

/* ---------- vigilar ---------- */

export function cuidarHoyos(partida: UltimoHoyo, dt: number) {
  for (const luchador of partida.vivos) {
    const { guardian } = luchador;
    guardian.respiro = Math.max(0, guardian.respiro - dt);
    if (guardian.caido > 0) {
      levantarse(partida, luchador, dt);
    } else {
      vigilar(partida, luchador, dt);
    }
  }
}
function levantarse(partida: UltimoHoyo, luchador: Luchador, dt: number) {
  const { guardian } = luchador;
  if (partida.entorno.t >= TIEMPOS.RECTA_FINAL) {
    return; // en la recta final el que cayó, cayó
  }

  guardian.caido -= dt;
  if (guardian.caido <= 0) {
    guardian.caido = 0;
    guardian.vida = Math.ceil(GUARDIAN.VIDA * GUARDIAN.VUELVE_CON);
    guardian.blanco = null;
    partida.suceder(luchador, { q: 'guardianVuelve' });
  }
}

function vigilar(partida: UltimoHoyo, luchador: Luchador, dt: number) {
  const { guardian } = luchador;
  if (!sigueAhi(partida, luchador)) {
    guardian.blanco = elegirBlanco(partida, luchador);
    guardian.recarga = GUARDIAN.APUNTA;
  }

  if (!guardian.blanco) {
    return;
  }

  guardian.recarga -= dt;
  if (guardian.recarga <= 0) {
    guardian.recarga = GUARDIAN.ENTRE_DISPAROS;
    disparar(partida, luchador);
  }
}
/** ¿Su blanco sigue adentro del círculo? */
function sigueAhi(partida: UltimoHoyo, luchador: Luchador): boolean {
  const { blanco } = luchador.guardian;
  if (!blanco) {
    return false;
  }

  if ('bochita' in blanco) {
    return partida.bochitas.some(q => q.id === blanco.bochita && seLeAnima(luchador, q));
  }

  return lePuedeDisparar(luchador, partida.luchadores[blanco.jugador]);
}
const seLeAnima = (luchador: Luchador, { de, vida, p }: Bochita) =>
  de !== luchador.jugador.i && vida > 0 && enElCirculo(luchador, p);
const lePuedeDisparar = (luchador: Luchador, rival: Luchador) =>
  rival !== luchador &&
  enLaCancha(rival) &&
  !estaCon(rival, 'esquive') &&
  enElCirculo(luchador, rival.jugador.bola.p);

/** Se elige recién cuando no tiene a nadie: por eso quien llegó primero recibe primero. Si llegan a la vez, o quedan los
    dos, las bochitas van antes */
function elegirBlanco(partida: UltimoHoyo, luchador: Luchador): Luchador['guardian']['blanco'] {
  const { guardian } = luchador.base;
  const cerca = ({ p }: { p: V3 }) => Math.hypot(guardian.x - p.x, guardian.z - p.z);
  const [bochita] = partida.bochitas.filter(q => seLeAnima(luchador, q)).sort((a, b) => cerca(a) - cerca(b));
  if (bochita) {
    return { bochita: bochita.id };
  }

  const [rival] = partida.luchadores
    .filter(otro => lePuedeDisparar(luchador, otro))
    .sort((a, b) => cerca(a.jugador.bola) - cerca(b.jugador.bola));
  return rival ? { jugador: rival.jugador.i } : null;
}

/** Golpear al dueño adentro del círculo de su guardián tiene su precio: pasa a apuntarle a quien le pegó */
export function culparEnElCirculo(quien: Luchador, aQuien: Luchador) {
  const { guardian } = aQuien;
  const yaLoMira = guardian.blanco && 'jugador' in guardian.blanco;
  if (guardianEnPie(aQuien) && !yaLoMira && lePuedeDisparar(aQuien, quien)) {
    guardian.blanco = { jugador: quien.jugador.i };
    guardian.recarga = Math.min(guardian.recarga, GUARDIAN.APUNTA);
  }
}

function disparar(partida: UltimoHoyo, luchador: Luchador) {
  const { blanco } = luchador.guardian;
  if (!blanco) {
    return;
  }

  if ('bochita' in blanco) {
    const bochita = partida.bochitas.find(q => q.id === blanco.bochita)!;
    bochita.vida--;
    partida.suceder(luchador, { q: 'dispara', hacia: { ...bochita.p }, aJugador: null });
    return;
  }

  const rival = partida.luchadores[blanco.jugador];
  partida.suceder(luchador, {
    q: 'dispara',
    hacia: { ...rival.jugador.bola.p },
    aJugador: rival.jugador
  });
  if (!estaCon(rival, 'plantarse') && rival.protegido <= 0) {
    lastimar(partida, rival, 1, luchador);
  }
}

/** El guardián de este jugador deja de cuidar */
export function voltear({ guardian }: Luchador) {
  guardian.vida = 0;
  guardian.caido = GUARDIAN.CAIDO;
  guardian.blanco = null;
}

/* ---------- lastimarlo ---------- */

/** Una pelota lo chocó a esa velocidad */
export function chocarGuardian(partida: UltimoHoyo, luchador: Luchador, por: Luchador, fuerza: number) {
  const { guardian } = luchador;
  if (fuerza < GUARDIAN.LE_DUELE || guardian.respiro > 0 || !guardianEnPie(luchador)) {
    return;
  }

  guardian.respiro = GUARDIAN.RESPIRO;
  herirGuardian(partida, luchador, por, golpeAlGuardian(por), por.jugador.bola.p);
}
export function herirGuardian(partida: UltimoHoyo, luchador: Luchador, por: Luchador, cuanto: number, p: V3) {
  const { guardian } = luchador;
  const saco = Math.min(guardian.vida, cuanto);
  guardian.vida -= saco;
  por.hizo.guardian += saco;
  partida.suceder(luchador, { q: 'guardianHerido', por: por.jugador, p: { ...p } });
  if (guardian.vida > 0) {
    return;
  }

  voltear(luchador);
  por.monedas += PREMIOS.GUARDIAN;
  partida.suceder(luchador, { q: 'guardianCae', por: por.jugador });
}
