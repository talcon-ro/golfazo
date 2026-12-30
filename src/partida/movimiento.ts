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
import { enBoca } from '../fisica/hoyo';
import { acomodar, barrido, despegar, enRampa, lugarLibre } from '../fisica/lugares';
import { paso } from '../fisica/paso';
import type { Evento } from '../fisica/tipos';
import { distNav } from '../mundo/navegar';
import { copaCerca } from '../mundo/suelo';
import type { Partida } from './partida';
import type { Jugador, Lugar } from './tipos';

/** Lo que el bot tenía pensado ya no sirve: su pelota está en otro lugar */
export function olvidarPlan(j: Jugador) {
  j.bot.plan = null;
  j.bot.pide = false;
}
/** Le da a la pelota el tamaño que le toca según los efectos vigentes */
export function ajustarTamano(partida: Partida, j: Jugador) {
  const enSuTiro = j.fase === 'rueda' && !j.empujado;
  const efectos = enSuTiro ? j.esteTiro : j.proximoTiro;
  const comun = efectos.fun ? MEDIDAS.RADIO_FUN_SIZE : MEDIDAS.RADIO_PELOTA;
  const radio = efectos.super ? MEDIDAS.RADIO_SUPER_SIZE : comun;
  if (radio === j.bola.r) {
    return;
  }

  const crece = radio > j.bola.r;
  cambiarRadio(j.bola, radio);
  if (crece && partida.propio(j)) {
    despegar(partida.mundo, j.bola);
  }
}
/** Un paso de una pelota en movimiento, y qué pasa si con ese paso se detiene, cae o emboca */
export function rodarPelota(partida: Partida, j: Jugador) {
  // trabada en la boca del hoyo: nada la saca de ahí
  if (j.quedaTrabada > 0) {
    j.quedaTrabada -= FISICA.PASO;
    if (j.quedaTrabada <= 0) {
      soltarDeLaBoca(partida, j);
    }

    return;
  }

  const resultado = paso(partida.mundo, j.bola, partida.entorno, evento => avisarChoque(partida, j, evento));
  juntarCajas(partida, j);
  if (resultado === 'quieta' && (trabarEnLaBoca(partida, j) || seguirPorLaRampa(partida, j))) {
    return;
  }

  const empujada = j.empujado;
  if (resultado === 'hoyo') {
    embocar(partida, j, empujada);
  } else if (resultado === 'caida') {
    j.fase = 'cae';
    j.faltaVolver = 1;
    partida.avisar({ a: 'caida', j, p: { ...j.bola.p }, sola: !empujada });
  } else if (resultado === 'quieta') {
    frenar(partida, j, empujada);
  }
}

function juntarCajas(partida: Partida, j: Jugador) {
  const { p, r } = j.bola;
  partida.bloques.forEach((caja, i) => {
    const laToca =
      Math.hypot(caja.p.x - p.x, caja.p.z - p.z) <= 0.42 + r && Math.abs(p.y - caja.p.y - 0.5) <= 0.9;
    if (caja.vuelve > 0 || !laToca) {
      return;
    }

    caja.vuelve = SEGUNDOS_SIN_CUBO;
    const poder = j.poderes.length < MAX_PODERES ? sortearPoder(partida, i) : null;
    if (poder) {
      j.poderes.push(poder);
    }

    partida.avisar({ a: 'bloque', j, i, poder });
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
function trabarEnLaBoca(partida: Partida, j: Jugador): boolean {
  if (!enBoca(partida.mundo, j.bola)) {
    return false;
  }

  j.quedaTrabada = SEGUNDOS_TRABADA;
  partida.avisar({ a: 'trabada', j });
  return true;
}
/** Terminó en un lugar imposible: se la corre al piso libre más cercano, y si es una rampa sigue rodando */
function seguirPorLaRampa({ mundo }: Partida, j: Jugador): boolean {
  if (!acomodar(mundo, j.bola)) {
    return false;
  }

  j.bola.w = { x: 0, y: 0, z: 0 };
  j.vecesCorrida++;
  if (j.vecesCorrida > 2 || !enRampa(mundo, j.bola.p)) {
    return false;
  }

  empujar(j.bola, 0, 0, 0);
  return true;
}

function embocar(partida: Partida, j: Jugador, empujada: boolean) {
  const { suma } = copaCerca(partida.mundo, j.bola.p);
  j.empujado = false;
  j.golpes = Math.max(1, j.golpes) + suma;
  j.fase = 'listo';
  j.embocada = true;
  partida.avisar({ a: 'embocada', j, suma });
  if (!empujada || partida.turno === j) {
    esperarTrasTiro(partida, 1.3);
  }
}

function frenar(partida: Partida, j: Jugador, empujada: boolean) {
  j.empujado = false;
  j.bola.mods = {};
  j.fase = 'apunta';
  ajustarTamano(partida, j);
  j.bot.pausa = 0.7 + Math.random() * 2;
  // un buen tiro la deja cerca del hoyo, o la acerca mucho
  const loQueFalta = ({ x, z }: V3) => distNav(partida.mundo.nav, x, z);
  const antes = loQueFalta(j.previa.p);
  const ahora = loQueFalta(j.bola.p);
  const seAcerco = (ahora < 3.2 && antes > 6) || antes - ahora > 14;
  partida.avisar({ a: 'quieta', j, bueno: !empujada && seAcerco, empujado: empujada });
  if (!empujada) {
    esperarTrasTiro(partida, 0.7);
  }
}

/** Se le terminó Super Size arriba del hoyo */
export function soltarDeLaBoca(partida: Partida, j: Jugador) {
  j.quedaTrabada = 0;
  j.esteTiro.super = false;
  j.proximoTiro.super = false;
  ajustarTamano(partida, j);
  partida.avisar({ a: 'suelta', j });
}

/** Avisa un choque, y si fue contra un bumper puesto por alguien le saca una vida */
export function avisarChoque(partida: Partida, j: Jugador, evento: Evento) {
  partida.avisar({ a: 'fisica', j, e: evento });
  if (evento.tipo === 'puesto') {
    golpearPuesto(partida, j, evento.id);
  }
}

/** Los bumpers puestos por jugadores tienen tres vidas */
export function golpearPuesto(partida: Partida, j: Jugador, id: number) {
  const { puestos } = partida.entorno;
  const cual = puestos.findIndex(puesto => puesto.id === id);
  const bumper = puestos[cual];
  if (!bumper || bumper.fijo) {
    return;
  }

  bumper.golpes++;
  if (bumper.golpes >= VIDAS_DEL_BUMPER) {
    puestos.splice(cual, 1);
    partida.avisar({ a: 'rompe', j, p: bumper.p, id });
  }
}

/** Por turnos: un respiro para ver cómo terminó el tiro antes de pasar al siguiente */
export function esperarTrasTiro(partida: Partida, segundos: number) {
  if (partida.config.turnos && partida.jugadores.some(j => j.fase !== 'listo')) {
    partida.pausa = segundos;
  }
}

/** La devuelve al lugar de donde salió */
export function volverDeLaCaida(partida: Partida, j: Jugador) {
  const { mundo, entorno } = partida;
  const laTiraron = j.empujado;
  j.empujado = false;
  const { p, portal } = j.previa;
  const deDondeSalio = { x: p.x, y: p.y - MEDIDAS.RADIO_PELOTA, z: p.z };
  const { x, y, z } = deDondeSalio;
  // si la tiró un aspa, vuelve cerca pero donde el aspa no llega
  const corrida = laTiraron && barrido(mundo, x, z, y);
  j.bola = nuevaBola(corrida ? lugarLibre(mundo, x, z, y) : deDondeSalio, j.i);
  j.bola.portal = corrida ? -1 : portal;
  j.fase = 'apunta';
  ajustarTamano(partida, j);
  if (entorno.rafagas.length) {
    // ya la tiró Wind: que no se la lleve otra vez
    j.vecesQueLaLlevo = 9;
  }

  j.bot.pausa = 0.8;
  partida.avisar({ a: 'vuelve', j });
  if (!laTiraron) {
    esperarTrasTiro(partida, 0.5);
  }
}

/** Se le acabó el reloj (o se fue) sin embocar */
export function quedarSinTiempo(partida: Partida, j: Jugador) {
  j.golpes = golpesSinTiempo(j.golpes, partida.mundo.par);
  j.fase = 'listo';
  j.salio = false;
  partida.avisar({ a: 'limite', j });
  esperarTrasTiro(partida, 1.2);
}

/** Dónde está apoyada su pelota */
export function lugarDe({ bola }: Jugador): Lugar {
  const { p, r, portal } = bola;
  return { p: { x: p.x, y: p.y - r, z: p.z }, portal };
}

/** Deja su pelota quieta en otro lugar, con el tamaño que le toca */
export function mudar(partida: Partida, j: Jugador, { p, portal }: Lugar) {
  j.bola = nuevaBola(p, j.i);
  j.bola.portal = portal;
  Object.assign(j, {
    fase: 'apunta',
    salio: true,
    empujado: false,
    revisarViento: 0,
    vecesQueLaLlevo: 0,
    vecesCorrida: 0,
    quedaTrabada: 0,
    previa: { p: { ...p, y: p.y + MEDIDAS.RADIO_PELOTA }, portal }
  } satisfies Partial<Jugador>);
  ajustarTamano(partida, j);
  olvidarPlan(j);
}
