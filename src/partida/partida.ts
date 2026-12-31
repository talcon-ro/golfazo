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
import { armarHoyo } from '../mapas/armarHoyo';
import { canchaDe } from '../mapas/cancha';
import { copaCerca } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import { pensarBot } from './bots';
import { contar, cuentasEnCero } from './cuentas';
import { usarPoderBot } from './poderesDeBot';
import { moverSiLaEmpujan, moverSiSoplaWind, sacarDeAbajoDelBumper } from './empujones';
import { olvidarPlan, quedarSinTiempo, rodarPelota, taponDe, volverDeLaCaida } from './movimiento';
import { separarPelotas } from './roces';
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
    this.jugadores = config.jugadores.map((ficha, i) => ({
      ...ficha,
      i,
      bola: nuevaBola({ x: 0, y: 0, z: 0 }, i),
      previa: { p: { x: 0, y: 0, z: 0 }, portal: -1 },
      historia: [],
      fase: 'apunta',
      golpes: 0,
      tarjeta: [],
      cuentas: cuentasEnCero(),
      reloj: 0,
      poderes: [],
      proximoTiro: {},
      esteTiro: {},
      quedaUnlovaball: 0,
      quedaGas: 0,
      proximoGas: 0,
      empujado: false,
      esRoce: false,
      vecesSeparada: 0,
      proximoRoce: 0,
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
    contar(aviso);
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

  rivales(jugador: Jugador) {
    return this.jugadores.filter(otro => otro !== jugador && otro.fase !== 'listo');
  }

  propio(jugador: Jugador) {
    return jugador.tipo !== 'remoto';
  }

  iniciarHoyo(iC = this.iCancha, iH = this.iHoyo) {
    const c = this.config.canchas[iC];
    this.iCancha = iC;
    this.iHoyo = iH = c.hoyo ?? iH;
    this.hoyosArmados++;
    const datos = canchaDe(c).hoyos[iH];
    this.mundo = armarHoyo(c, datos, iH);
    this.entorno = entornoDe(this.mundo);
    this.ultimoPuesto = 0;
    this.bloques = this.mundo.bloques.map(p => ({ p, vuelve: 0 }));
    for (const jugador of this.jugadores) {
      Object.assign(jugador, {
        bola: nuevaBola(this.mundo.salida, jugador.i),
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
        esRoce: false,
        vecesSeparada: 0,
        proximoRoce: 0,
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
    this.alArmarHoyo();
    this.avisar({ a: 'hoyo' });
  }
  /** Para los modos que le agregan cosas al hoyo: se llama con todo armado, antes de avisar */
  protected alArmarHoyo() {}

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

  /** ¿Puede tirar ahora? Que otra pelota la haya corrido un poquito no le saca el tiro de las manos */
  puede(jugador: Jugador) {
    const laEstanCorriendo = jugador.fase === 'rueda' && jugador.empujado && jugador.esRoce;
    return (
      this.estado === 'juego' &&
      (jugador.fase === 'apunta' || laEstanCorriendo) &&
      (!this.config.turnos || this.turno === jugador) &&
      this.pausa <= 0
    );
  }

  private pasarTurno() {
    const i = this.turno ? this.orden.indexOf(this.turno) : -1;
    for (let k = 1; k <= this.orden.length; k++) {
      const jugador = this.orden[(i + k) % this.orden.length];
      if (jugador.fase !== 'listo') {
        this.turno = jugador;
        this.pausa = 0;
        jugador.bot.pausa = 0.8;
        this.avisar({ a: 'turno', j: jugador });
        return;
      }
    }
  }

  mods(jugador: Jugador): Mods {
    const p = jugador.proximoTiro;
    return { ghost: p.ghost, magnet: p.magnet, chip: p.chip && !p.ghost, sticky: p.sticky, zany: p.zany };
  }

  disparar(jugador: Jugador, ang: number, fuerza: number) {
    if (!this.puede(jugador)) {
      return;
    }

    const mods = this.mods(jugador);
    jugador.previa = {
      p: { ...jugador.bola.p, y: jugador.bola.p.y - jugador.bola.r + MEDIDAS.RADIO_PELOTA },
      portal: jugador.bola.portal
    };
    jugador.historia.push(jugador.previa);
    jugador.esteTiro = jugador.proximoTiro;
    jugador.proximoTiro = {};
    jugador.golpes++;
    jugador.vecesCorrida = 0;
    jugador.salio = true;
    jugador.empujado = false;
    jugador.vecesSeparada = 0;
    jugador.tranquila = 9;
    jugador.revisarViento = jugador.vecesQueLaLlevo = 0;
    jugador.fase = 'rueda';
    olvidarPlan(jugador);
    golpear(jugador.bola, Math.cos(ang), -Math.sin(ang), Math.max(0.03, Math.min(1, fuerza)), mods);
    this.avisar({ a: 'golpe', j: jugador, fuerza });
  }

  /** Avanza la partida un paso fijo de física */
  paso() {
    const dt = FISICA.PASO;
    this.entorno.t += dt;
    for (const jugador of this.jugadores) {
      if (jugador.embocada && jugador.desdeQueEmboco < SEGUNDOS_EN_LA_COPA) {
        jugador.desdeQueEmboco += dt;
        pasoCopa(copaCerca(this.mundo, jugador.bola.p), jugador.bola);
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

    for (const jugador of this.jugadores) {
      if (jugador.fase === 'listo') {
        this.pasoDelQueTermino(jugador, dt);
      } else if (this.propio(jugador)) {
        this.pasoPropio(jugador, dt);
      } else {
        this.pasoRemoto(jugador, dt);
      }
    }

    separarPelotas(this);
    if (this.jugadores.every(jugador => jugador.fase === 'listo')) {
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

    if (entorno.rafagas.some(rafaga => entorno.t > rafaga.fin)) {
      entorno.rafagas = entorno.rafagas.filter(rafaga => entorno.t <= rafaga.fin);
    }

    entorno.repelen.length = 0;
    entorno.tapones = this.jugadores.flatMap(jugador => taponDe(this, jugador) ?? []);
    for (const jugador of this.jugadores) {
      if (jugador.quedaGas > 0) {
        jugador.quedaGas -= dt;
      }

      if (jugador.quedaUnlovaball > 0) {
        jugador.quedaUnlovaball -= dt;
        if (jugador.fase !== 'listo') {
          entorno.repelen.push({ de: jugador.i, p: jugador.bola.p });
        }
      }
    }
  }

  /** Un bot que ya terminó sigue molestando con los poderes que le quedaron */
  private pasoDelQueTermino(jugador: Jugador, dt: number) {
    if (jugador.tipo !== 'bot' || !jugador.poderes.length) {
      return;
    }

    jugador.bot.pausa -= dt;
    if (jugador.bot.pausa <= 0) {
      jugador.bot.pausa = 3 + Math.random() * 6;
      if (Math.random() < 0.5) {
        usarPoderBot(this, jugador);
      }
    }
  }

  /** De los que se simulan en otro equipo solo corre el reloj, por si se fueron sin avisar */
  private pasoRemoto(jugador: Jugador, dt: number) {
    if (jugador.fase !== 'rueda' || !jugador.empujado) {
      jugador.reloj -= dt;
    }

    if (this.anfitrion && jugador.reloj < -8) {
      quedarSinTiempo(this, jugador);
    }
  }

  private pasoPropio(jugador: Jugador, dt: number) {
    if (jugador.fase === 'rueda') {
      rodarPelota(this, jugador);
    } else if (jugador.fase === 'cae') {
      jugador.faltaVolver -= dt;
      if (jugador.faltaVolver <= 0) {
        volverDeLaCaida(this, jugador);
      }
    } else if (!this.pasoQuieta(jugador, dt)) {
      return;
    }

    if (jugador.fase !== 'apunta' && !jugador.empujado && !this.config.turnos) {
      jugador.reloj = Math.max(0, jugador.reloj - dt);
    }
  }

  /** Quieta en la cancha: la pueden empujar, le corre el reloj y, si es un bot, piensa. Devuelve si sigue jugando */
  private pasoQuieta(jugador: Jugador, dt: number): boolean {
    if (!sacarDeAbajoDelBumper(this, jugador) && !(jugador.salio && moverSiLaEmpujan(this, jugador, dt))) {
      moverSiSoplaWind(this, jugador);
    }

    if (!this.puede(jugador)) {
      return true;
    }

    jugador.reloj -= dt;
    if (jugador.reloj <= 0) {
      quedarSinTiempo(this, jugador);
      return false;
    }

    if (jugador.tipo === 'bot') {
      pensarBot(this, jugador, dt);
    }

    return true;
  }

  /* ---- poderes ---- */
  /** Ya terminó el hoyo y espera al resto: puede seguir usando los poderes que afectan a los demás */
  esperando(jugador: Jugador) {
    return this.estado === 'juego' && jugador.fase === 'listo';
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
  for (const jugador of partida.jugadores) {
    jugador.tarjeta.push(jugador.golpes);
  }

  partida.pares.push(partida.mundo.par);
  partida.avisar({ a: 'finHoyo' });
}
