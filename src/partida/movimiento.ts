/* Lo que le pasa a una pelota que rueda: frenar, caerse, embocar, juntar cajas. Lo que mueve a una quieta está en
   empujones.ts */

import { uno } from '../comun/azar';
import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import { IDS, MAX_PODERES, PODERES, type IdPoder } from '../configuracion/poderes';
import {
  golpesSinTiempo,
  SEGUNDOS_SIN_CUBO,
  SEGUNDOS_TRABADA,
  VIDAS_DEL_BUMPER
} from '../configuracion/reglas';
import { cambiarRadio, empujar, nuevaBola } from '../fisica/bola';
import type { Tapon } from '../fisica/entorno';
import { enBoca } from '../fisica/hoyo';
import { acomodar, barrido, despegar, enRampa, lugarLibre } from '../fisica/lugares';
import { paso } from '../fisica/paso';
import type { Evento } from '../fisica/tipos';
import { distNav } from '../mundo/navegar';
import { copaCerca } from '../mundo/suelo';
import { especialDe } from './especiales';
import type { Partida } from './partida';
import type { Jugador, Lugar } from './tipos';

/** Lo que el bot tenía pensado ya no sirve: su pelota está en otro lugar */
export function olvidarPlan(jugador: Jugador) {
  jugador.bot.plan = null;
  jugador.bot.pide = false;
}
/** Le da a la pelota el tamaño que le toca según los efectos vigentes */
export function ajustarTamano(partida: Partida, jugador: Jugador) {
  const enSuTiro = jugador.fase === 'rueda' && !jugador.empujado;
  const efectos = enSuTiro ? jugador.esteTiro : jugador.proximoTiro;
  const comun = efectos.fun ? MEDIDAS.RADIO_FUN_SIZE : MEDIDAS.RADIO_PELOTA;
  const radio = efectos.super ? MEDIDAS.RADIO_SUPER_SIZE : comun;
  if (radio === jugador.bola.r) {
    return;
  }

  const crece = radio > jugador.bola.r;
  cambiarRadio(jugador.bola, radio);
  if (crece && partida.propio(jugador)) {
    despegar(partida.mundo, jugador.bola);
  }
}
/** Un paso de una pelota en movimiento, y qué pasa si con ese paso se detiene, cae o emboca */
export function rodarPelota(partida: Partida, jugador: Jugador) {
  // trabada en la boca del hoyo: nada la saca de ahí
  if (jugador.quedaTrabada > 0) {
    jugador.quedaTrabada -= FISICA.PASO;
    if (jugador.quedaTrabada <= 0) {
      soltarDeLaBoca(partida, jugador);
    }

    return;
  }

  const resultado = paso(partida.mundo, jugador.bola, partida.entorno, evento =>
    avisarChoque(partida, jugador, evento)
  );
  juntarCajas(partida, jugador);
  if (resultado === 'quieta' && (trabarEnLaBoca(partida, jugador) || seguirPorLaRampa(partida, jugador))) {
    return;
  }

  const empujada = jugador.empujado;
  if (resultado === 'hoyo') {
    embocar(partida, jugador, empujada);
  } else if (resultado === 'caida') {
    jugador.fase = 'cae';
    jugador.faltaVolver = 1;
    partida.avisar({ a: 'caida', j: jugador, p: { ...jugador.bola.p }, sola: !empujada });
  } else if (resultado === 'quieta') {
    frenar(partida, jugador, empujada);
  }
}

function juntarCajas(partida: Partida, jugador: Jugador) {
  const { p, r } = jugador.bola;
  partida.bloques.forEach((caja, i) => {
    const laToca =
      Math.hypot(caja.p.x - p.x, caja.p.z - p.z) <= 0.42 + r && Math.abs(p.y - caja.p.y - 0.5) <= 0.9;
    if (caja.vuelve > 0 || !laToca) {
      return;
    }

    caja.vuelve = SEGUNDOS_SIN_CUBO;
    const { poderes } = especialDe(partida.config.canchas[partida.iCancha], partida.iHoyo);
    for (let da = 0; da < poderes; da++) {
      const poder = jugador.poderes.length < MAX_PODERES ? sortearPoder(partida, i) : null;
      if (poder) {
        jugador.poderes.push(poder);
      }

      partida.avisar({ a: 'bloque', j: jugador, i, poder });
    }
  });
}
/** Lo que dice el mapa para esa caja o para el hoyo; si no dice nada, cualquiera. Sin rivales, solo los que sirven solo */
function sortearPoder({ mundo: { datos }, jugadores, config }: Partida, caja: number): IdPoder {
  const delMapa = (datos.deCubo?.[caja] ?? datos.poderes) as IdPoder[] | undefined;
  const sirveSolo = (id: IdPoder) => PODERES[id].solo;
  const posibles = (delMapa ?? IDS).filter(id => PODERES[id]);
  const conRivales = jugadores.length > 1 || (config.prueba && delMapa);
  const ahora = conRivales ? posibles : posibles.filter(sirveSolo);
  return uno(ahora.length ? ahora : IDS.filter(sirveSolo));
}

/** Una XL no entra en el hoyo: queda trabada en la boca. Cuando se le va el efecto se achica, cae y recién ahí cuenta */
function trabarEnLaBoca(partida: Partida, jugador: Jugador): boolean {
  if (!enBoca(partida.mundo, jugador.bola)) {
    return false;
  }

  jugador.quedaTrabada = SEGUNDOS_TRABADA;
  partida.avisar({ a: 'trabada', j: jugador });
  return true;
}
/** Si la de este jugador es una XL que está encima de un hoyo, cómo lo tapa. Cuenta desde que llega, aunque todavía no se
    haya trabado: si no, por un momento se podría entrar a través de ella */
export function taponDe({ mundo }: Partida, { fase, salio, bola }: Jugador): Tapon | undefined {
  const { p, r, mods } = bola;
  const estaEnLaCancha = salio && (fase === 'rueda' || fase === 'apunta');
  if (!estaEnLaCancha || r <= MEDIDAS.RADIO_HOYO || mods.ghost) {
    return;
  }

  const { x, y: boca, z } = copaCerca(mundo, p);
  const vaPorElAire = p.y - boca > r + 0.15;
  const dejaLugar = Math.hypot(p.x - x, p.z - z) >= r + MEDIDAS.RADIO_PELOTA;
  if (!vaPorElAire && !dejaLugar) {
    return { de: bola.de, p: { ...p }, r, boca };
  }
}

/** Terminó en un lugar imposible: se la corre al piso libre más cercano, y si es una rampa sigue rodando */
function seguirPorLaRampa({ mundo }: Partida, jugador: Jugador): boolean {
  if (!acomodar(mundo, jugador.bola)) {
    return false;
  }

  jugador.bola.w = { x: 0, y: 0, z: 0 };
  jugador.vecesCorrida++;
  if (jugador.vecesCorrida > 2 || !enRampa(mundo, jugador.bola.p)) {
    return false;
  }

  empujar(jugador.bola, 0, 0, 0);
  return true;
}

function embocar(partida: Partida, jugador: Jugador, empujada: boolean) {
  const { suma } = copaCerca(partida.mundo, jugador.bola.p);
  jugador.empujado = false;
  jugador.golpes = Math.max(1, jugador.golpes) + suma;
  jugador.fase = 'listo';
  jugador.embocada = true;
  partida.avisar({ a: 'embocada', j: jugador, suma });
  if (!empujada || partida.turno === jugador) {
    esperarTrasTiro(partida, 1.3);
  }
}

function frenar(partida: Partida, jugador: Jugador, empujada: boolean) {
  jugador.empujado = false;
  jugador.bola.mods = {};
  jugador.fase = 'apunta';
  ajustarTamano(partida, jugador);
  jugador.bot.pausa = 0.7 + Math.random() * 2;
  // un buen tiro la deja cerca del hoyo, o la acerca mucho
  const loQueFalta = ({ x, z }: V3) => distNav(partida.mundo.nav, x, z);
  const antes = loQueFalta(jugador.previa.p);
  const ahora = loQueFalta(jugador.bola.p);
  const seAcerco = (ahora < 3.2 && antes > 6) || antes - ahora > 14;
  partida.avisar({ a: 'quieta', j: jugador, bueno: !empujada && seAcerco, empujado: empujada });
  if (!empujada) {
    esperarTrasTiro(partida, 0.7);
  }
}

/** Se le terminó Super Size arriba del hoyo */
export function soltarDeLaBoca(partida: Partida, jugador: Jugador) {
  jugador.quedaTrabada = 0;
  jugador.esteTiro.super = false;
  jugador.proximoTiro.super = false;
  ajustarTamano(partida, jugador);
  partida.avisar({ a: 'suelta', j: jugador });
}

/** Avisa un choque, y si fue contra un bumper puesto por alguien le saca una vida */
export function avisarChoque(partida: Partida, jugador: Jugador, evento: Evento) {
  partida.avisar({ a: 'fisica', j: jugador, e: evento });
  if (evento.tipo === 'puesto') {
    golpearPuesto(partida, jugador, evento.id);
  }
}

/** Los bumpers puestos por jugadores tienen tres vidas */
export function golpearPuesto(partida: Partida, jugador: Jugador, id: number) {
  const { puestos } = partida.entorno;
  const cual = puestos.findIndex(puesto => puesto.id === id);
  const bumper = puestos[cual];
  if (!bumper || bumper.fijo) {
    return;
  }

  bumper.golpes++;
  if (bumper.golpes >= VIDAS_DEL_BUMPER) {
    puestos.splice(cual, 1);
    partida.avisar({ a: 'rompe', j: jugador, p: bumper.p, id });
  }
}

/** Por turnos: un respiro para ver cómo terminó el tiro antes de pasar al siguiente */
export function esperarTrasTiro(partida: Partida, segundos: number) {
  if (partida.config.turnos && partida.jugadores.some(jugador => jugador.fase !== 'listo')) {
    partida.pausa = segundos;
  }
}

/** La devuelve al lugar de donde salió */
export function volverDeLaCaida(partida: Partida, jugador: Jugador) {
  const { mundo, entorno } = partida;
  const laTiraron = jugador.empujado;
  jugador.empujado = false;
  const { p, portal } = jugador.previa;
  const deDondeSalio = { x: p.x, y: p.y - MEDIDAS.RADIO_PELOTA, z: p.z };
  const { x, y, z } = deDondeSalio;
  // si la tiró un aspa, vuelve cerca pero donde el aspa no llega
  const corrida = laTiraron && barrido(mundo, x, z, y);
  jugador.bola = nuevaBola(corrida ? lugarLibre(mundo, x, z, y) : deDondeSalio, jugador.i);
  jugador.bola.portal = corrida ? -1 : portal;
  jugador.fase = 'apunta';
  ajustarTamano(partida, jugador);
  if (entorno.rafagas.length) {
    // ya la tiró Wind: que no se la lleve otra vez
    jugador.vecesQueLaLlevo = 9;
  }

  jugador.bot.pausa = 0.8;
  partida.avisar({ a: 'vuelve', j: jugador });
  if (!laTiraron) {
    esperarTrasTiro(partida, 0.5);
  }
}

/** Se le acabó el reloj (o se fue) sin embocar */
export function quedarSinTiempo(partida: Partida, jugador: Jugador) {
  jugador.golpes = golpesSinTiempo(jugador.golpes, partida.mundo.par);
  jugador.fase = 'listo';
  jugador.salio = false;
  partida.avisar({ a: 'limite', j: jugador });
  esperarTrasTiro(partida, 1.2);
}

/** Dónde está apoyada su pelota */
export function lugarDe({ bola }: Jugador): Lugar {
  const { p, r, portal } = bola;
  return { p: { x: p.x, y: p.y - r, z: p.z }, portal };
}

/** Deja su pelota quieta en otro lugar, con el tamaño que le toca */
export function mudar(partida: Partida, jugador: Jugador, { p, portal }: Lugar) {
  jugador.bola = nuevaBola(p, jugador.i);
  jugador.bola.portal = portal;
  Object.assign(jugador, {
    fase: 'apunta',
    salio: true,
    empujado: false,
    revisarViento: 0,
    vecesQueLaLlevo: 0,
    vecesCorrida: 0,
    quedaTrabada: 0,
    previa: { p: { ...p, y: p.y + MEDIDAS.RADIO_PELOTA }, portal }
  } satisfies Partial<Jugador>);
  ajustarTamano(partida, jugador);
  olvidarPlan(jugador);
}
