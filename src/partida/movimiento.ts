/* Lo que le pasa a la pelota: rodar, caerse, embocar, que la empujen o la sople el viento */

import { F } from '../configuracion/fisica';
import { M } from '../configuracion/medidas';
import { IDS, MAX_PODERES, PODERES, type IdPoder } from '../configuracion/poderes';
import { sinTiempo, T_BLOQUE, T_TRABA, VIDAS } from '../configuracion/reglas';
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
  const e = j.fase === 'rueda' && !j.empujado ? j.tiro : j.prox;
  const r = e.super ? M.RXL : e.fun ? M.RXS : M.RB;
  if (r === j.bola.r) {
    return;
  }

  const crece = r > j.bola.r;
  cambiarRadio(j.bola, r);
  if (crece && partida.propio(j)) {
    despegar(partida.m, j.bola);
  }
}
/** Lo que puede mover a una pelota quieta: gas, tornados, Unlovaball, y las aspas y los bloques móviles cuando le llegan */
export function moverSiLaEmpujan(partida: Partida, j: Jugador, dt: number): boolean {
  const b = j.bola;
  const p = b.p;
  const t = partida.en.t;
  const va = (por: 'gas' | 'tornado' | 'repele' | 'aspa', x: number, y: number, z: number) => {
    j.previa = { p: { ...p, y: p.y - b.r + M.RB }, portal: b.portal };
    j.fase = 'rueda';
    j.empujado = true;
    olvidarPlan(j);
    empujar(b, x, y, z);
    b.espera = por === 'tornado' ? 0.7 : 0;
    partida.avisar({ a: 'empuje', j, por });
    return true;
  };

  for (const q of partida.en.tornados) {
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

  for (const q of partida.en.repelen) {
    if (q.de !== j.i) {
      const dx = p.x - q.p.x;
      const dz = p.z - q.p.z;
      const d = Math.hypot(dx, dz) || 1;
      if (d < F.R_REPELE * 0.8 && Math.abs(p.y - q.p.y) < 1.2) {
        const v = 5 + 8 * (1 - d / F.R_REPELE);
        return va('repele', (dx / d) * v, 0, (dz / d) * v);
      }
    }
  }

  if (laEmpujan(partida.m, b, t)) {
    // el golpe se lo da la física, con la velocidad del brazo
    if (j.libre > 4.5) {
      j.cadena = t;
    }

    j.libre = 0;
    if (t - j.cadena < 10) {
      return va('aspa', 0, 0, 0);
    }

    const l = lugarLibre(partida.m, p.x, p.z, p.y - b.r);
    mudar(partida, j, { p: l, portal: -1 });
    j.cadena = t;
    j.bot.pausa = 0.8;
    partida.avisar({ a: 'vuelve', j });
    return true; // hace rato que la llevan y la traen sin dejarla tirar: la sueltan al lado, donde no llegan
  }

  if (j.gas > 0 && (j.tGas -= dt) <= 0) {
    j.tGas = 1.8 + Math.random() * 3;
    const a = Math.random() * 6.283;
    const v = 1.8 + Math.random() * 2.2;
    return va('gas', Math.cos(a) * v, 0, Math.sin(a) * v);
  }

  j.libre += dt;
  return false;
}
/** Wind también se lleva a las quietas que están en su camino, hasta que algo las ataje. A una que estuvo rebotando en el lugar, que ya movió cuatro veces o que se cayó por su culpa, la deja en paz hasta el próximo tiro */
export function moverSiSoplaWind(partida: Partida, j: Jugador) {
  const { en, m } = partida;
  const b = j.bola;
  if (!en.rafagas.length || en.t < j.aire) {
    return;
  }

  j.aire = en.t + 1;
  if (!en.rafagas.some(f => enChorro(f, b.p))) {
    return;
  }

  if (
    j.soplos >= 4 ||
    (j.soplos && Math.hypot(b.p.x - j.previa.p.x, b.p.z - j.previa.p.z) < b.t * 0.8) ||
    !laLleva(m, b, en)
  ) {
    return;
  }

  j.previa = { p: { ...b.p, y: b.p.y - b.r + M.RB }, portal: b.portal };
  j.soplos++;
  j.corrida = 0;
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
  const m = partida.m;
  const b = j.bola;
  const p = b.p;
  const pie = p.y - b.r;
  const q = partida.en.puestos.find(
    q =>
      Math.hypot(p.x - q.p.x, p.z - q.p.z) < M.R_BUMPER + b.r - 0.03 && Math.abs(pie - q.p.y) < M.ALTO_BUMPER
  );
  if (!q) {
    return false;
  }

  const R = M.R_BUMPER + b.r + 0.02;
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
    j.previa = { p: { x, y: y + M.RB, z }, portal: -1 };
    j.corrida = 0;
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

  for (let n = q.golpes; n < VIDAS; n++) {
    avisarChoque(partida, j, { tipo: 'puesto', p: { ...q.p }, id: q.id });
  }

  return true; // no hay adónde correrla: se rompe el bumper
}
export function rodarPelota(partida: Partida, j: Jugador) {
  if (j.traba > 0) {
    if ((j.traba -= F.DT) <= 0) {
      soltarDeLaBoca(partida, j);
    }

    return;
  } // trabada en la boca del hoyo: nada la saca de ahí

  const r = paso(partida.m, j.bola, partida.en, e => avisarChoque(partida, j, e));
  const p = j.bola.p;
  for (let i = 0; i < partida.bloques.length; i++) {
    const b = partida.bloques[i];
    if (
      b.vuelve > 0 ||
      Math.hypot(b.p.x - p.x, b.p.z - p.z) > 0.42 + j.bola.r ||
      Math.abs(p.y - b.p.y - 0.5) > 0.9
    ) {
      continue;
    }

    b.vuelve = T_BLOQUE;
    let id: IdPoder | null = null;
    if (j.poderes.length < MAX_PODERES) {
      const d = partida.m.datos;
      const dice = d.deCubo?.[i] ?? d.poderes;
      const L = ((dice ?? IDS) as IdPoder[]).filter(k => PODERES[k]);
      const s = partida.jug.length > 1 || (partida.cfg.prueba && dice) ? L : L.filter(k => PODERES[k].solo);
      const l = s.length ? s : IDS.filter(k => PODERES[k].solo);
      id = l[(Math.random() * l.length) | 0];
      j.poderes.push(id);
    }

    partida.avisar({ a: 'bloque', j, i, poder: id });
  }

  // una XL no entra en el hoyo: queda trabada en la boca. Cuando se le va el efecto se achica, cae y recién ahí cuenta
  if (r === 'quieta' && enBoca(partida.m, j.bola)) {
    j.traba = T_TRABA;
    partida.avisar({ a: 'trabada', j });
    return;
  }

  if (r === 'rueda') {
    return;
  }

  // terminó en un lugar imposible: se corre al piso libre más cercano, y si es una rampa sigue rodando
  if (r === 'quieta' && acomodar(partida.m, j.bola)) {
    j.bola.w = { x: 0, y: 0, z: 0 };
    if (j.corrida++ < 2 && enRampa(partida.m, p)) {
      empujar(j.bola, 0, 0, 0);
      return;
    }
  }

  const emp = j.empujado;
  j.empujado = false;
  if (r === 'hoyo') {
    const suma = copaCerca(partida.m, p).suma;
    j.golpes = Math.max(1, j.golpes) + suma;
    j.fase = 'listo';
    j.embocada = true;
    partida.avisar({ a: 'embocada', j, suma });
    if (!emp || partida.turno === j) {
      esperarTrasTiro(partida, 1.3);
    }
  } else if (r === 'caida') {
    j.fase = 'cae';
    j.tCae = 1;
    partida.avisar({ a: 'caida', j, p: { ...p }, sola: !emp });
    j.empujado = emp;
  } else {
    j.bola.mods = {};
    j.fase = 'apunta';
    ajustarTamano(partida, j);
    j.bot.pausa = 0.7 + Math.random() * 2;
    const antes = distNav(partida.m.nav, j.previa.p.x, j.previa.p.z);
    const ahora = distNav(partida.m.nav, p.x, p.z);
    partida.avisar({
      a: 'quieta',
      j,
      bueno: !emp && ((ahora < 3.2 && antes > 6) || antes - ahora > 14),
      empujado: emp
    });
    if (!emp) {
      esperarTrasTiro(partida, 0.7);
    }
  }
}
/** Se le terminó Super Size arriba del hoyo */
export function soltarDeLaBoca(partida: Partida, j: Jugador) {
  j.traba = 0;
  j.tiro.super = j.prox.super = false;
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
  const i = partida.en.puestos.findIndex(p => p.id === id);
  const q = partida.en.puestos[i];
  if (q && !q.fijo && ++q.golpes >= VIDAS) {
    partida.en.puestos.splice(i, 1);
    partida.avisar({ a: 'rompe', j, p: q.p, id });
  }
}
export function esperarTrasTiro(partida: Partida, s: number) {
  if (partida.cfg.turnos && partida.jug.some(j => j.fase !== 'listo')) {
    partida.pausa = s;
  }
}
export function volverDeLaCaida(partida: Partida, j: Jugador) {
  const emp = j.empujado;
  j.empujado = false;
  const q = { x: j.previa.p.x, y: j.previa.p.y - M.RB, z: j.previa.p.z };
  const l = emp && barrido(partida.m, q.x, q.z, q.y) ? lugarLibre(partida.m, q.x, q.z, q.y) : q; // la tiró un aspa: vuelve cerca, donde el aspa no llega
  j.bola = nuevaBola(l, j.i);
  j.bola.portal = l === q ? j.previa.portal : -1;
  j.fase = 'apunta';
  ajustarTamano(partida, j);
  if (partida.en.rafagas.length) {
    j.soplos = 9;
  }

  j.bot.pausa = 0.8;
  partida.avisar({ a: 'vuelve', j });
  if (!emp) {
    esperarTrasTiro(partida, 0.5);
  }
}
/** Se le acabó el reloj (o se fue) sin embocar */
export function quedarSinTiempo(partida: Partida, j: Jugador) {
  j.golpes = sinTiempo(j.golpes, partida.m.par);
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
    aire: 0,
    soplos: 0,
    corrida: 0,
    traba: 0,
    previa: { p: { ...l.p, y: l.p.y + M.RB }, portal: l.portal }
  });
  ajustarTamano(partida, j);
  olvidarPlan(j);
}
