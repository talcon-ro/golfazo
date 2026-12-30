/* Una partida: turnos, golpes y pasos. No dibuja nada: avisa lo que pasa y otros lo muestran. Lo demás de las reglas está en los archivos de al lado */

import type { Plan } from '../bots/planear';
import type { DatosHoyo } from '../canchas/tipos';
import type { V3 } from '../comun/tipos';
import { FISICA } from '../configuracion/fisica';
import { MEDIDAS } from '../configuracion/medidas';
import { segundosDelHoyo, SIN_RELOJ, SEGUNDOS_EN_LA_COPA } from '../configuracion/reglas';
import { golpear, nuevaBola } from '../fisica/bola';
import { entornoDe, nuevoEntorno, type Entorno } from '../fisica/entorno';
import type { Entradas } from '../fisica/entradas';
import { pasoCopa } from '../fisica/hoyo';
import type { Mods } from '../fisica/tipos';
import { canchaDe } from '../mapas/cancha';
import { compilar } from '../mundo/compilar';
import { espejar } from '../mundo/espejar';
import { copaCerca } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { pensarBot } from './bots';
import { usarPoderBot } from './poderesDeBot';
import {
  moverSiLaEmpujan,
  moverSiSoplaWind,
  olvidarPlan,
  quedarSinTiempo,
  rodarPelota,
  sacarDeAbajoDelBumper,
  volverDeLaCaida
} from './movimiento';
import type { Aviso, Config, Jugador, PedidoPlan } from './tipos';

/** Segundos para un hoyo: lo que diga el mapa o lo que toca por su par */
const relojDe = (m: Mundo) =>
  m.datos.reloj === -1 ? SIN_RELOJ * 2 : m.datos.reloj || segundosDelHoyo(m.par);
export class Partida {
  m!: Mundo;
  jug: Jugador[];
  iC = 0;
  iH = 0;
  nHoyo = 0;
  pares: number[] = [];
  en: Entorno = nuevoEntorno();
  estado: 'intro' | 'juego' | 'finHoyo' = 'intro';
  bloques: { p: V3; vuelve: number }[] = [];
  turno: Jugador | null = null;
  /** en línea, el anfitrión corta a quien dejó de responder */
  anfitrion = false;
  private orden: Jugador[] = [];
  pausa = 0;
  gen = 0;
  nPuesto = 0;

  constructor(
    public cfg: Config,
    private alAvisar: (x: Aviso) => void,
    public pedirPlan: (q: PedidoPlan) => Promise<Plan>
  ) {
    this.jug = cfg.jugadores.map((f, i) => ({
      ...f,
      i,
      bola: nuevaBola({ x: 0, y: 0, z: 0 }, i),
      previa: { p: { x: 0, y: 0, z: 0 }, portal: -1 },
      hist: [],
      fase: 'apunta',
      golpes: 0,
      tarjeta: [],
      usados: 0,
      caidas: 0,
      reloj: 0,
      poderes: [],
      prox: {},
      tiro: {},
      repele: 0,
      gas: 0,
      tGas: 0,
      empujado: false,
      cadena: 0,
      libre: 9,
      aire: 0,
      soplos: 0,
      corrida: 0,
      salio: false,
      embocada: false,
      tCae: 0,
      tCopa: 0,
      traba: 0,
      mano: 1.1 + Math.random() * 0.9,
      bot: { plan: null, pide: false, t: 0, pausa: 0 }
    }));
  }

  /** Todo lo que pasa sale por acá, también lo que llega por la red */
  avisar(x: Aviso) {
    if (x.a === 'poder') {
      x.j.usados++;
    } else if (x.a === 'caida' && x.sola) {
      x.j.caidas++;
    }

    this.alAvisar(x);
  }

  get cancha() {
    return canchaDe(this.cfg.canchas[this.iC]);
  }

  /** Todos los hoyos de la partida, en orden: los de la cancha o, en Torneo, uno de cada una */
  get hoyos(): DatosHoyo[] {
    return this.cfg.modo === 'torneo'
      ? this.cfg.canchas.map(c => canchaDe(c).hoyos[c.hoyo ?? 0])
      : this.cancha.hoyos;
  }

  /** Cuál de esos hoyos se está jugando, desde 0. Es el número de la tarjeta, no el que tiene en su cancha */
  get iT() {
    return this.cfg.modo === 'torneo' ? this.iC : this.iH;
  }

  get datos() {
    return this.cancha.hoyos[this.iH];
  }

  get ultimoHoyo() {
    return this.iT === this.hoyos.length - 1;
  }

  rivales(j: Jugador) {
    return this.jug.filter(q => q !== j && q.fase !== 'listo');
  }

  propio(j: Jugador) {
    return j.tipo !== 'remoto';
  }

  iniciarHoyo(iC = this.iC, iH = this.iH) {
    const c = this.cfg.canchas[iC];
    this.iC = iC;
    this.iH = iH = c.hoyo ?? iH;
    this.gen++;
    const d = canchaDe(c).hoyos[iH];
    this.m = compilar(c.espejo ? espejar(d) : d, !!c.m);
    this.en = entornoDe(this.m);
    this.nPuesto = 0;
    this.bloques = this.m.bloques.map(p => ({ p, vuelve: 0 }));
    for (const j of this.jug) {
      Object.assign(j, {
        bola: nuevaBola(this.m.salida, j.i),
        previa: { p: { ...this.m.salida, y: this.m.salida.y + MEDIDAS.RADIO_PELOTA }, portal: -1 },
        hist: [],
        fase: 'apunta',
        golpes: 0,
        reloj: relojDe(this.m),
        prox: {},
        tiro: {},
        repele: 0,
        gas: 0,
        empujado: false,
        cadena: 0,
        libre: 9,
        aire: 0,
        soplos: 0,
        salio: false,
        embocada: false,
        tCopa: 0,
        traba: 0,
        bot: { plan: null, pide: false, t: 0, pausa: 0.6 + Math.random() * 2.2 }
      });
    }

    const n = this.jug.length;
    const k = this.nHoyo % n;
    this.orden = [...this.jug.slice(k), ...this.jug.slice(0, k)];
    this.turno = null;
    this.pausa = 0;
    this.estado = 'intro';
    this.avisar({ a: 'hoyo' });
  }

  empezar() {
    if (this.estado !== 'intro') {
      return;
    }

    this.estado = 'juego';
    this.avisar({ a: 'juego' });
    if (this.cfg.turnos) {
      this.pasarTurno();
    }
  }

  siguienteHoyo() {
    this.nHoyo++;
    if (this.cfg.modo === 'torneo') {
      this.iC++;
    } else {
      this.iH++;
    }

    this.iniciarHoyo();
  }

  /** ¿Puede tirar ahora? */
  puede(j: Jugador) {
    return (
      this.estado === 'juego' &&
      j.fase === 'apunta' &&
      (!this.cfg.turnos || this.turno === j) &&
      this.pausa <= 0
    );
  }

  private pasarTurno() {
    const i = this.turno ? this.orden.indexOf(this.turno) : -1;
    for (let k = 1; k <= this.orden.length; k++) {
      const j = this.orden[(i + k) % this.orden.length];
      if (j.fase !== 'listo') {
        this.turno = j;
        this.pausa = 0;
        j.bot.pausa = 0.8;
        this.avisar({ a: 'turno', j });
        return;
      }
    }
  }

  mods(j: Jugador): Mods {
    const p = j.prox;
    return { ghost: p.ghost, magnet: p.magnet, chip: p.chip && !p.ghost, sticky: p.sticky, zany: p.zany };
  }

  disparar(j: Jugador, ang: number, fuerza: number) {
    if (!this.puede(j)) {
      return;
    }

    const mods = this.mods(j);
    j.previa = { p: { ...j.bola.p, y: j.bola.p.y - j.bola.r + MEDIDAS.RADIO_PELOTA }, portal: j.bola.portal };
    j.hist.push(j.previa);
    j.tiro = j.prox;
    j.prox = {};
    j.golpes++;
    j.corrida = 0;
    j.salio = true;
    j.empujado = false;
    j.libre = 9;
    j.aire = j.soplos = 0;
    j.fase = 'rueda';
    olvidarPlan(j);
    golpear(j.bola, Math.cos(ang), -Math.sin(ang), Math.max(0.03, Math.min(1, fuerza)), mods);
    this.avisar({ a: 'golpe', j, fuerza });
  }

  /** Avanza la partida un paso fijo de física */
  paso() {
    const dt = FISICA.PASO;
    this.en.t += dt;
    for (const j of this.jug) {
      if (j.embocada && j.tCopa < SEGUNDOS_EN_LA_COPA) {
        j.tCopa += dt;
        pasoCopa(copaCerca(this.m, j.bola.p), j.bola);
      }
    }

    if (this.estado !== 'juego') {
      return;
    }

    this.vencerEfectos(dt);
    if (this.pausa > 0) {
      this.pausa -= dt;
      if (this.pausa <= 0 && this.cfg.turnos) {
        this.pasarTurno();
      }
    }

    for (const j of this.jug) {
      if (j.fase === 'listo') {
        this.pasoDelQueTermino(j, dt);
      } else if (this.propio(j)) {
        this.pasoPropio(j, dt);
      } else {
        this.pasoRemoto(j, dt);
      }
    }

    if (this.jug.every(j => j.fase === 'listo')) {
      terminarHoyo(this);
    }
  }

  /** Vuelven las cajas, se van los tornados y los vientos, y se les pasa a cada uno lo que tenía */
  private vencerEfectos(dt: number) {
    const { en } = this;
    for (const b of this.bloques) {
      if (b.vuelve > 0) {
        b.vuelve -= dt;
      }
    }

    if (en.tornados.some(q => en.t > q.fin)) {
      en.tornados = en.tornados.filter(q => en.t <= q.fin);
    }

    if (en.rafagas.some(q => en.t > q.fin)) {
      en.rafagas = en.rafagas.filter(q => en.t <= q.fin);
    }

    en.repelen.length = 0;
    for (const j of this.jug) {
      if (j.gas > 0) {
        j.gas -= dt;
      }

      if (j.repele > 0) {
        j.repele -= dt;
        if (j.fase !== 'listo') {
          en.repelen.push({ de: j.i, p: j.bola.p });
        }
      }
    }
  }

  /** Un bot que ya terminó sigue molestando con los poderes que le quedaron */
  private pasoDelQueTermino(j: Jugador, dt: number) {
    if (j.tipo !== 'bot' || !j.poderes.length) {
      return;
    }

    j.bot.pausa -= dt;
    if (j.bot.pausa <= 0) {
      j.bot.pausa = 3 + Math.random() * 6;
      if (Math.random() < 0.5) {
        usarPoderBot(this, j);
      }
    }
  }

  /** De los que se simulan en otro equipo solo corre el reloj, por si se fueron sin avisar */
  private pasoRemoto(j: Jugador, dt: number) {
    if (j.fase !== 'rueda' || !j.empujado) {
      j.reloj -= dt;
    }

    if (this.anfitrion && j.reloj < -8) {
      quedarSinTiempo(this, j);
    }
  }

  private pasoPropio(j: Jugador, dt: number) {
    if (j.fase === 'rueda') {
      rodarPelota(this, j);
    } else if (j.fase === 'cae') {
      j.tCae -= dt;
      if (j.tCae <= 0) {
        volverDeLaCaida(this, j);
      }
    } else if (!this.pasoQuieta(j, dt)) {
      return;
    }

    if (j.fase !== 'apunta' && !j.empujado && !this.cfg.turnos) {
      j.reloj = Math.max(0, j.reloj - dt);
    }
  }

  /** Quieta en la cancha: la pueden empujar, le corre el reloj y, si es un bot, piensa. Devuelve si sigue jugando */
  private pasoQuieta(j: Jugador, dt: number): boolean {
    if (!sacarDeAbajoDelBumper(this, j) && !(j.salio && moverSiLaEmpujan(this, j, dt))) {
      moverSiSoplaWind(this, j);
    }

    if (!this.puede(j)) {
      return true;
    }

    j.reloj -= dt;
    if (j.reloj <= 0) {
      quedarSinTiempo(this, j);
      return false;
    }

    if (j.tipo === 'bot') {
      pensarBot(this, j, dt);
    }

    return true;
  }

  /* ---- poderes ---- */
  /** Ya terminó el hoyo y espera al resto: puede seguir usando los poderes que afectan a los demás */
  esperando(j: Jugador) {
    return this.estado === 'juego' && j.fase === 'listo';
  }

  hEntradas: { k: string; l: Entradas[] } | null = null;
}
export function terminarHoyo(partida: Partida) {
  if (partida.estado !== 'juego') {
    return;
  }

  partida.estado = 'finHoyo';
  partida.turno = null;
  for (const j of partida.jug) {
    j.tarjeta.push(j.golpes);
  }

  partida.pares.push(partida.m.par);
  partida.avisar({ a: 'finHoyo' });
}
