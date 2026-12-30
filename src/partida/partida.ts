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
import { moverSiLaEmpujan, moverSiSoplaWind, sacarDeAbajoDelBumper } from './empujones';
import { olvidarPlan, quedarSinTiempo, rodarPelota, volverDeLaCaida } from './movimiento';
import type { Aviso, Config, Jugador, PedidoPlan } from './tipos';

/** Segundos para un hoyo: lo que diga el mapa o lo que toca por su par */
const relojDe = (mundo: Mundo) =>
  mundo.datos.reloj === -1 ? SIN_RELOJ * 2 : mundo.datos.reloj || segundosDelHoyo(mundo.par);
/** El estado de una partida, y las acciones de quien juega */
export class Partida {
  mundo!: Mundo;
  jugadores: Jugador[];
  iCancha = 0;
  iHoyo = 0;
  hoyosPasados = 0;
  pares: number[] = [];
  entorno: Entorno = nuevoEntorno();
  estado: 'intro' | 'juego' | 'finHoyo' = 'intro';
  bloques: { p: V3; vuelve: number }[] = [];
  turno: Jugador | null = null;
  /** en línea, el anfitrión corta a quien dejó de responder */
  anfitrion = false;
  private orden: Jugador[] = [];
  pausa = 0;
  hoyosArmados = 0;
  ultimoPuesto = 0;

  constructor(
    public config: Config,
    private alAvisar: (aviso: Aviso) => void,
    public pedirPlan: (q: PedidoPlan) => Promise<Plan>
  ) {
    this.jugadores = config.jugadores.map((f, i) => ({
      ...f,
      i,
      bola: nuevaBola({ x: 0, y: 0, z: 0 }, i),
      previa: { p: { x: 0, y: 0, z: 0 }, portal: -1 },
      historia: [],
      fase: 'apunta',
      golpes: 0,
      tarjeta: [],
      usados: 0,
      caidas: 0,
      reloj: 0,
      poderes: [],
      proximoTiro: {},
      esteTiro: {},
      quedaUnlovaball: 0,
      quedaGas: 0,
      proximoGas: 0,
      empujado: false,
      empujadaDesde: 0,
      tranquila: 9,
      revisarViento: 0,
      vecesQueLaLlevo: 0,
      vecesCorrida: 0,
      salio: false,
      embocada: false,
      faltaVolver: 0,
      desdeQueEmboco: 0,
      quedaTrabada: 0,
      pulso: 1.1 + Math.random() * 0.9,
      bot: { plan: null, pide: false, t: 0, pausa: 0 }
    }));
  }

  /** Todo lo que pasa sale por acá, también lo que llega por la red */
  avisar(aviso: Aviso) {
    if (aviso.a === 'poder') {
      aviso.j.usados++;
    } else if (aviso.a === 'caida' && aviso.sola) {
      aviso.j.caidas++;
    }

    this.alAvisar(aviso);
  }

  get cancha() {
    return canchaDe(this.config.canchas[this.iCancha]);
  }

  /** Todos los hoyos de la partida, en orden: los de la cancha o, en Torneo, uno de cada una */
  get hoyos(): DatosHoyo[] {
    return this.config.modo === 'torneo'
      ? this.config.canchas.map(c => canchaDe(c).hoyos[c.hoyo ?? 0])
      : this.cancha.hoyos;
  }

  /** Cuál de esos hoyos se está jugando, desde 0. Es el número de la tarjeta, no el que tiene en su cancha */
  get iTarjeta() {
    return this.config.modo === 'torneo' ? this.iCancha : this.iHoyo;
  }

  get datos() {
    return this.cancha.hoyos[this.iHoyo];
  }

  get ultimoHoyo() {
    return this.iTarjeta === this.hoyos.length - 1;
  }

  rivales(j: Jugador) {
    return this.jugadores.filter(q => q !== j && q.fase !== 'listo');
  }

  propio(j: Jugador) {
    return j.tipo !== 'remoto';
  }

  iniciarHoyo(iC = this.iCancha, iH = this.iHoyo) {
    const c = this.config.canchas[iC];
    this.iCancha = iC;
    this.iHoyo = iH = c.hoyo ?? iH;
    this.hoyosArmados++;
    const datos = canchaDe(c).hoyos[iH];
    this.mundo = compilar(c.espejo ? espejar(datos) : datos, !!c.m);
    this.entorno = entornoDe(this.mundo);
    this.ultimoPuesto = 0;
    this.bloques = this.mundo.bloques.map(p => ({ p, vuelve: 0 }));
    for (const j of this.jugadores) {
      Object.assign(j, {
        bola: nuevaBola(this.mundo.salida, j.i),
        previa: { p: { ...this.mundo.salida, y: this.mundo.salida.y + MEDIDAS.RADIO_PELOTA }, portal: -1 },
        historia: [],
        fase: 'apunta',
        golpes: 0,
        reloj: relojDe(this.mundo),
        proximoTiro: {},
        esteTiro: {},
        quedaUnlovaball: 0,
        quedaGas: 0,
        empujado: false,
        empujadaDesde: 0,
        tranquila: 9,
        revisarViento: 0,
        vecesQueLaLlevo: 0,
        salio: false,
        embocada: false,
        desdeQueEmboco: 0,
        quedaTrabada: 0,
        bot: { plan: null, pide: false, t: 0, pausa: 0.6 + Math.random() * 2.2 }
      } satisfies Partial<Jugador>);
    }

    const n = this.jugadores.length;
    const k = this.hoyosPasados % n;
    this.orden = [...this.jugadores.slice(k), ...this.jugadores.slice(0, k)];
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
    if (this.config.turnos) {
      this.pasarTurno();
    }
  }

  siguienteHoyo() {
    this.hoyosPasados++;
    if (this.config.modo === 'torneo') {
      this.iCancha++;
    } else {
      this.iHoyo++;
    }

    this.iniciarHoyo();
  }

  /** ¿Puede tirar ahora? */
  puede(j: Jugador) {
    return (
      this.estado === 'juego' &&
      j.fase === 'apunta' &&
      (!this.config.turnos || this.turno === j) &&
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
    const p = j.proximoTiro;
    return { ghost: p.ghost, magnet: p.magnet, chip: p.chip && !p.ghost, sticky: p.sticky, zany: p.zany };
  }

  disparar(j: Jugador, ang: number, fuerza: number) {
    if (!this.puede(j)) {
      return;
    }

    const mods = this.mods(j);
    j.previa = { p: { ...j.bola.p, y: j.bola.p.y - j.bola.r + MEDIDAS.RADIO_PELOTA }, portal: j.bola.portal };
    j.historia.push(j.previa);
    j.esteTiro = j.proximoTiro;
    j.proximoTiro = {};
    j.golpes++;
    j.vecesCorrida = 0;
    j.salio = true;
    j.empujado = false;
    j.tranquila = 9;
    j.revisarViento = j.vecesQueLaLlevo = 0;
    j.fase = 'rueda';
    olvidarPlan(j);
    golpear(j.bola, Math.cos(ang), -Math.sin(ang), Math.max(0.03, Math.min(1, fuerza)), mods);
    this.avisar({ a: 'golpe', j, fuerza });
  }

  /** Avanza la partida un paso fijo de física */
  paso() {
    const dt = FISICA.PASO;
    this.entorno.t += dt;
    for (const j of this.jugadores) {
      if (j.embocada && j.desdeQueEmboco < SEGUNDOS_EN_LA_COPA) {
        j.desdeQueEmboco += dt;
        pasoCopa(copaCerca(this.mundo, j.bola.p), j.bola);
      }
    }

    if (this.estado !== 'juego') {
      return;
    }

    this.vencerEfectos(dt);
    if (this.pausa > 0) {
      this.pausa -= dt;
      if (this.pausa <= 0 && this.config.turnos) {
        this.pasarTurno();
      }
    }

    for (const j of this.jugadores) {
      if (j.fase === 'listo') {
        this.pasoDelQueTermino(j, dt);
      } else if (this.propio(j)) {
        this.pasoPropio(j, dt);
      } else {
        this.pasoRemoto(j, dt);
      }
    }

    if (this.jugadores.every(j => j.fase === 'listo')) {
      terminarHoyo(this);
    }
  }

  /** Vuelven las cajas, se van los tornados y los vientos, y se les pasa a cada uno lo que tenía */
  private vencerEfectos(dt: number) {
    const { entorno } = this;
    for (const b of this.bloques) {
      if (b.vuelve > 0) {
        b.vuelve -= dt;
      }
    }

    if (entorno.tornados.some(q => entorno.t > q.fin)) {
      entorno.tornados = entorno.tornados.filter(q => entorno.t <= q.fin);
    }

    if (entorno.rafagas.some(q => entorno.t > q.fin)) {
      entorno.rafagas = entorno.rafagas.filter(q => entorno.t <= q.fin);
    }

    entorno.repelen.length = 0;
    for (const j of this.jugadores) {
      if (j.quedaGas > 0) {
        j.quedaGas -= dt;
      }

      if (j.quedaUnlovaball > 0) {
        j.quedaUnlovaball -= dt;
        if (j.fase !== 'listo') {
          entorno.repelen.push({ de: j.i, p: j.bola.p });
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
      j.faltaVolver -= dt;
      if (j.faltaVolver <= 0) {
        volverDeLaCaida(this, j);
      }
    } else if (!this.pasoQuieta(j, dt)) {
      return;
    }

    if (j.fase !== 'apunta' && !j.empujado && !this.config.turnos) {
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

  entradasHechas: { clave: string; lista: Entradas[] } | null = null;
}
/** Terminaron todos: anota los golpes y avisa */
export function terminarHoyo(partida: Partida) {
  if (partida.estado !== 'juego') {
    return;
  }

  partida.estado = 'finHoyo';
  partida.turno = null;
  for (const j of partida.jugadores) {
    j.tarjeta.push(j.golpes);
  }

  partida.pares.push(partida.mundo.par);
  partida.avisar({ a: 'finHoyo' });
}
