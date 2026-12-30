/* Lo que le pasa a la pelota: rodar, caerse, embocar, que la empujen o la sople el viento */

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
import { enChorro, posTornado } from '../fisica/entorno';
import { enBoca } from '../fisica/hoyo';
import { acomodar, barrido, despegar, enRampa, laEmpujan, lugarLibre } from '../fisica/lugares';
import { paso } from '../fisica/paso';
import { laLleva } from '../fisica/simular';
import type { Evento } from '../fisica/tipos';
import { distNav } from '../mundo/navegar';
import { copaCerca, suelo } from '../mundo/suelo';
import { lugarOcupado } from './lugares';
import type { Partida } from './partida';
import type { Jugador, Lugar } from './tipos';

export function olvidarPlan(j: Jugador) {
  j.bot.plan = null;
  j.bot.pide = false;
}
/** Tamaño que le toca según los efectos vigentes */
export function ajustarTamano(partida: Partida, j: Jugador) {
  const e = j.fase === 'rueda' && !j.empujado ? j.esteTiro : j.proximoTiro;
  const comun = e.fun ? MEDIDAS.RADIO_FUN_SIZE : MEDIDAS.RADIO_PELOTA;
  const r = e.super ? MEDIDAS.RADIO_SUPER_SIZE : comun;
  if (r === j.bola.r) {
    return;
  }

  const crece = r > j.bola.r;
  cambiarRadio(j.bola, r);
  if (crece && partida.propio(j)) {
    despegar(partida.mundo, j.bola);
  }
}
/** Lo que puede mover a una pelota quieta: gas, tornados, Unlovaball, y las aspas y los bloques móviles cuando le llegan */
export function moverSiLaEmpujan(partida: Partida, j: Jugador, dt: number): boolean {
  const b = j.bola;
  const p = b.p;
  const t = partida.entorno.t;
  const va = (por: 'gas' | 'tornado' | 'repele' | 'aspa', x: number, y: number, z: number) => {
    j.previa = { p: { ...p, y: p.y - b.r + MEDIDAS.RADIO_PELOTA }, portal: b.portal };
    j.fase = 'rueda';
    j.empujado = true;
    olvidarPlan(j);
    empujar(b, x, y, z);
    b.espera = por === 'tornado' ? 0.7 : 0;
    partida.avisar({ a: 'empuje', j, por });
    return true;
  };

  for (const q of partida.entorno.tornados) {
    if (q.de !== j.i) {
      const c = posTornado(q, t);
      const dx = p.x - c.x;
      const dz = p.z - c.z;
      const d = Math.hypot(dx, dz) || 1;
      if (d < 1.6 && Math.abs(p.y - c.y) < 1) {
        return va('tornado', (dx / d) * 6 - (dz / d) * 4, 5, (dz / d) * 6 + (dx / d) * 4);
      }
    }
  }

  for (const q of partida.entorno.repelen) {
    if (q.de !== j.i) {
      const dx = p.x - q.p.x;
      const dz = p.z - q.p.z;
      const d = Math.hypot(dx, dz) || 1;
      if (d < FISICA.RADIO_RECHAZO * 0.8 && Math.abs(p.y - q.p.y) < 1.2) {
        const v = 5 + 8 * (1 - d / FISICA.RADIO_RECHAZO);
        return va('repele', (dx / d) * v, 0, (dz / d) * v);
      }
    }
  }

  if (laEmpujan(partida.mundo, b, t)) {
    // el golpe se lo da la física, con la velocidad del brazo
    if (j.tranquila > 4.5) {
      j.empujadaDesde = t;
    }

    j.tranquila = 0;
    if (t - j.empujadaDesde < 10) {
      return va('aspa', 0, 0, 0);
    }

    const l = lugarLibre(partida.mundo, p.x, p.z, p.y - b.r);
    mudar(partida, j, { p: l, portal: -1 });
    j.empujadaDesde = t;
    j.bot.pausa = 0.8;
    partida.avisar({ a: 'vuelve', j });
    return true; // hace rato que la llevan y la traen sin dejarla tirar: la sueltan al lado, donde no llegan
  }

  if (j.quedaGas > 0) {
    j.proximoGas -= dt;
  }

  if (j.quedaGas > 0 && j.proximoGas <= 0) {
    j.proximoGas = 1.8 + Math.random() * 3;
    const a = Math.random() * 6.283;
    const v = 1.8 + Math.random() * 2.2;
    return va('gas', Math.cos(a) * v, 0, Math.sin(a) * v);
  }

  j.tranquila += dt;
  return false;
}
/** Wind también se lleva a las quietas que están en su camino, hasta que algo las ataje. A una que estuvo rebotando en el lugar, que ya movió cuatro veces o que se cayó por su culpa, la deja en paz hasta el próximo tiro */
export function moverSiSoplaWind(partida: Partida, j: Jugador) {
  const { entorno: en, mundo: m } = partida;
  const b = j.bola;
  if (!en.rafagas.length || en.t < j.revisarViento) {
    return;
  }

  j.revisarViento = en.t + 1;
  if (!en.rafagas.some(f => enChorro(f, b.p))) {
    return;
  }

  if (
    j.vecesQueLaLlevo >= 4 ||
    (j.vecesQueLaLlevo && Math.hypot(b.p.x - j.previa.p.x, b.p.z - j.previa.p.z) < b.t * 0.8) ||
    !laLleva(m, b, en)
  ) {
    return;
  }

  j.previa = { p: { ...b.p, y: b.p.y - b.r + MEDIDAS.RADIO_PELOTA }, portal: b.portal };
  j.vecesQueLaLlevo++;
  j.vecesCorrida = 0;
  j.salio = true;
  j.fase = 'rueda';
  j.empujado = true;
  olvidarPlan(j);
  empujar(b, 0, 0, 0);
  b.espera = 0;
  partida.avisar({ a: 'empuje', j, por: 'viento' });
}
/** Le pusieron un bumper encima a una pelota quieta: sale rodando hacia el lado libre más cercano. Si después se cae, vuelve a la orilla del bumper y no adentro */
export function sacarDeAbajoDelBumper(partida: Partida, j: Jugador): boolean {
  const m = partida.mundo;
  const b = j.bola;
  const p = b.p;
  const pie = p.y - b.r;
  const q = partida.entorno.puestos.find(
    ({ p: suyo }) =>
      Math.hypot(p.x - suyo.x, p.z - suyo.z) < MEDIDAS.RADIO_BUMPER + b.r - 0.03 &&
      Math.abs(pie - suyo.y) < MEDIDAS.ALTO_BUMPER
  );
  if (!q) {
    return false;
  }

  const R = MEDIDAS.RADIO_BUMPER + b.r + 0.02;
  const a0 = Math.hypot(p.x - q.p.x, p.z - q.p.z) > 0.05 ? Math.atan2(p.z - q.p.z, p.x - q.p.x) : j.i * 2.4;
  for (let k = 0; k < 24; k++) {
    const a = a0 + ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI) / 12;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const x = q.p.x + dx * R;
    const z = q.p.z + dz * R;
    const y = suelo(m, x, z, pie + 0.4);
    if (!(Math.abs(y - pie) < 0.4) || lugarOcupado(partida, x, z, y, b.r)) {
      continue;
    }

    p.x = x;
    p.y = y + b.r;
    p.z = z;
    b.portal = -1;
    j.previa = { p: { x, y: y + MEDIDAS.RADIO_PELOTA, z }, portal: -1 };
    j.vecesCorrida = 0;
    j.salio = true;
    j.fase = 'rueda';
    j.empujado = true;
    olvidarPlan(j);
    empujar(b, dx * 3.2, 0, dz * 3.2);
    b.espera = 0;
    partida.avisar({ a: 'empuje', j, por: 'bumper' });
    return true;
  }

  if (q.fijo) {
    return false;
  }

  for (let n = q.golpes; n < VIDAS_DEL_BUMPER; n++) {
    avisarChoque(partida, j, { tipo: 'puesto', p: { ...q.p }, id: q.id });
  }

  return true; // no hay adónde correrla: se rompe el bumper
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

  const resultado = paso(partida.mundo, j.bola, partida.entorno, e => avisarChoque(partida, j, e));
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
function sortearPoder({ mundo: { datos }, jugadores: jug, config: cfg }: Partida, caja: number): IdPoder {
  const delMapa = (datos.deCubo?.[caja] ?? datos.poderes) as IdPoder[] | undefined;
  const sirveSolo = (id: IdPoder) => PODERES[id].solo;
  const posibles = (delMapa ?? IDS).filter(id => PODERES[id]);
  const conRivales = jug.length > 1 || (cfg.prueba && delMapa);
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
function seguirPorLaRampa({ mundo: m }: Partida, j: Jugador): boolean {
  if (!acomodar(m, j.bola)) {
    return false;
  }

  j.bola.w = { x: 0, y: 0, z: 0 };
  j.vecesCorrida++;
  if (j.vecesCorrida > 2 || !enRampa(m, j.bola.p)) {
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
  const camino = ({ x, z }: V3) => distNav(partida.mundo.nav, x, z);
  const antes = camino(j.previa.p);
  const ahora = camino(j.bola.p);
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
export function avisarChoque(partida: Partida, j: Jugador, e: Evento) {
  partida.avisar({ a: 'fisica', j, e });
  if (e.tipo === 'puesto') {
    golpearPuesto(partida, j, e.id);
  }
}
/** Los bumpers puestos por jugadores tienen tres vidas */
export function golpearPuesto(partida: Partida, j: Jugador, id: number) {
  const i = partida.entorno.puestos.findIndex(p => p.id === id);
  const q = partida.entorno.puestos[i];
  if (q && !q.fijo && ++q.golpes >= VIDAS_DEL_BUMPER) {
    partida.entorno.puestos.splice(i, 1);
    partida.avisar({ a: 'rompe', j, p: q.p, id });
  }
}
export function esperarTrasTiro(partida: Partida, s: number) {
  if (partida.config.turnos && partida.jugadores.some(j => j.fase !== 'listo')) {
    partida.pausa = s;
  }
}
export function volverDeLaCaida(partida: Partida, j: Jugador) {
  const emp = j.empujado;
  j.empujado = false;
  const q = { x: j.previa.p.x, y: j.previa.p.y - MEDIDAS.RADIO_PELOTA, z: j.previa.p.z };
  const l = emp && barrido(partida.mundo, q.x, q.z, q.y) ? lugarLibre(partida.mundo, q.x, q.z, q.y) : q; // la tiró un aspa: vuelve cerca, donde el aspa no llega
  j.bola = nuevaBola(l, j.i);
  j.bola.portal = l === q ? j.previa.portal : -1;
  j.fase = 'apunta';
  ajustarTamano(partida, j);
  if (partida.entorno.rafagas.length) {
    j.vecesQueLaLlevo = 9;
  }

  j.bot.pausa = 0.8;
  partida.avisar({ a: 'vuelve', j });
  if (!emp) {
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
export function lugarDe(j: Jugador): Lugar {
  const b = j.bola;
  return { p: { x: b.p.x, y: b.p.y - b.r, z: b.p.z }, portal: b.portal };
}
/** Deja la pelota quieta en el lugar de otra, con su propio tamaño */
export function mudar(partida: Partida, j: Jugador, l: Lugar) {
  j.bola = nuevaBola(l.p, j.i);
  j.bola.portal = l.portal;
  Object.assign(j, {
    fase: 'apunta',
    salio: true,
    empujado: false,
    revisarViento: 0,
    vecesQueLaLlevo: 0,
    vecesCorrida: 0,
    quedaTrabada: 0,
    previa: { p: { ...l.p, y: l.p.y + MEDIDAS.RADIO_PELOTA }, portal: l.portal }
  } satisfies Partial<Jugador>);
  ajustarTamano(partida, j);
  olvidarPlan(j);
}
