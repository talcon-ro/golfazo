import { canchaDe, type Mapa } from './mapa';
import { compilar, copaCerca, distNav, espejar, navegar, suelo, M, type Mundo } from './mundo';
import { bumperTapa, entradas, ocupado, pisaTornado, type Entradas } from './copa';
import {
  barrido,
  laEmpujan,
  lugarLibre,
  acomodar,
  cambiarRadio,
  copiaBola,
  copiaEntorno,
  despegar,
  empujar,
  enBoca,
  enRampa,
  golpear,
  enChorro,
  laLleva,
  nuevaBola,
  entornoDe,
  nuevoEntorno,
  paso,
  pasoCopa,
  posTornado,
  F,
  type Entorno,
  type Puesto
} from './fisica';
import { ERROR, normal, type Plan } from './bot';
import { IDS, MAX_PODERES, PODERES, type IdPoder } from './poderes';
import { CANCHAS } from './canchas';
import type { Bola, DatosHoyo, Evento, Mods, V3 } from './tipos';

export const T_BLOQUE = 12;
export const VIDAS = 3;
export const T_COPA = 2.6;
/** Lo que tarda en irse Super Size cuando la pelota quedó trabada en la boca del hoyo */
export const T_TRABA = 2.4;
/** No hay máximo de golpes. Si se acaba el reloj sin embocar: los golpes que llevaba más PENA, y nunca menos que el par + PISO_TIEMPO */
export const PENA = 2;
export const PISO_TIEMPO = 3;
export const sinTiempo = (g: number, par: number) => Math.max(g + PENA, par + PISO_TIEMPO);
export const RANGO_TELE = 8;
export const T_REPELE = 20;
export const T_GAS = 25;
export const T_TORNADO = 30;
export const T_VIENTO = 30;
export const F_VIENTO = 6;
/** Separación entre las tres miras de One Too Many (rad) */
export const ABANICO = 0.42;
/** Balanceo de la mira: un solo vaivén suave de lado a lado, parejo alrededor de donde apunta el tirador, para poder calcular el medio. No tiembla. Con más fuerza se abre más */
export const balanceo = (t: number, f: number): number => (0.077 + 0.035 * f) * Math.sin(t * 2.6);
/** One Too Many: las tres miras se balancean cada una por su lado, con otro ritmo y otra amplitud */
export const tresMiras = (t: number): number[] =>
  [-1, 0, 1].map((o, k) => o * ABANICO + (0.22 + k * 0.035) * Math.sin(t * [1.9, 2.7, 2.25][k] + k * 2.4));

/** Altura de la cancha en (x, z), contando la boca del hoyo */
const alturaEn = (m: Mundo, x: number, z: number): number => {
  const y = suelo(m, x, z);
  return y === y ? y : (m.hoyos.find(h => Math.hypot(h.x - x, h.z - z) <= M.RH + 0.05)?.y ?? NaN);
};

export const relojHoyo = (par: number) => 60 + par * 20;
export const SIN_RELOJ = 36000;

/** Segundos para un hoyo: lo que diga el mapa o lo que toca por su par */
const relojDe = (m: Mundo) => (m.datos.reloj === -1 ? SIN_RELOJ * 2 : m.datos.reloj || relojHoyo(m.par));

export type Tipo = 'humano' | 'bot' | 'remoto';
export interface Ficha {
  nombre: string;
  color: number;
  tipo: Tipo;
  red?: string;
}
/** Efectos que duran un tiro */
export type Efecto =
  | 'ghost'
  | 'magnet'
  | 'steady'
  | 'chip'
  | 'zany'
  | 'guess'
  | 'sticky'
  | 'super'
  | 'fun'
  | 'twisted'
  | 'toomany'
  | 'reversi';
export type Efectos = Partial<Record<Efecto, boolean>>;

export interface Jugador extends Ficha {
  i: number;
  bola: Bola;
  previa: { p: V3; portal: number };
  /** de dónde salió cada tiro del hoyo, para Rewind */
  hist: { p: V3; portal: number }[];
  fase: 'apunta' | 'rueda' | 'cae' | 'listo';
  golpes: number;
  tarjeta: number[];
  reloj: number;
  poderes: IdPoder[];
  /** poderes usados y caídas al vacío en toda la partida, para los premios del final */
  usados: number;
  caidas: number;
  /** efectos que se consumen en el próximo tiro, y los del tiro en curso */
  prox: Efectos;
  tiro: Efectos;
  /** segundos que quedan de Unlovaball y de Gas Giant */
  repele: number;
  gas: number;
  tGas: number;
  /** se mueve por un empujón, no por un tiro */
  empujado: boolean;
  /** Wind: cuándo volver a mirar si se la lleva, y cuántas veces la movió desde el último tiro */
  /** desde cuándo la traen a mal traer las aspas y los bloques, y cuánto lleva tranquila */
  cadena: number;
  libre: number;
  aire: number;
  soplos: number;
  /** veces que hubo que correrla de lugar en este tiro */
  corrida: number;
  salio: boolean;
  embocada: boolean;
  tCae: number;
  /** segundos desde que embocó: mientras tanto se ve caer hasta el fondo */
  tCopa: number;
  /** pelota XL trabada en la boca del hoyo: segundos que le quedan al efecto */
  traba: number;
  /** puntería del bot: 1 = muy buena, 2 = floja */
  mano: number;
  bot: { plan: Plan | null; pide: boolean; t: number; pausa: number };
}
export interface PedidoPlan {
  cancha: CanchaElegida;
  hoyo: number;
  bola: Bola;
  mods: Mods;
  entorno: Entorno;
  error: { ang: number; fuerza: number };
  visto: V3[];
}
/** pel: semilla de las pelotas de otros deportes; casi siempre no hay (escena/pelotas.ts) */
export interface CanchaElegida {
  i: number;
  espejo: boolean;
  /** en Torneo se juega un solo hoyo de cada cancha: cuál */ hoyo?: number;
  pel?: number;
  /** con qué momento del día arranca: igual para todos los que juegan en línea */ hora?: number;
  /** un mapa hecho con el creador: reemplaza a la cancha i */ m?: Mapa;
}
/** Los hoyos de un torneo: cada uno de una cancha distinta, y de los fáciles a los difíciles (dentro de cada cancha la dificultad sube hoyo a hoyo) */
export function hoyosTorneo(n: number, azar = Math.random): { i: number; hoyo: number }[] {
  const l = CANCHAS.map((_, i) => i);
  for (let k = l.length - 1; k > 0; k--) {
    const q = (azar() * (k + 1)) | 0;
    [l[k], l[q]] = [l[q], l[k]];
  }

  return l.slice(0, n).map((i, k) => ({ i, hoyo: (((k + azar()) / n) * CANCHAS[i].hoyos.length) | 0 }));
}

export interface Config {
  modo: 'casual' | 'torneo';
  canchas: CanchaElegida[];
  jugadores: Ficha[];
  turnos: boolean;
  demo?: boolean;
  /** se está probando un mapa: al embocar vuelve al creador */ prueba?: boolean;
}

/** Dónde se apoya una pelota quieta, y el portal que la trajo */
interface Lugar {
  p: V3;
  portal: number;
}

/** Datos extra de un poder: dónde, hacia dónde, a quién */
export interface OpPoder {
  p?: V3;
  dir?: number;
  otro?: Jugador;
  id?: number;
}

export type Aviso =
  | { a: 'hoyo' }
  | { a: 'juego' }
  | { a: 'turno'; j: Jugador }
  | { a: 'golpe'; j: Jugador; fuerza: number }
  | { a: 'fisica'; j: Jugador; e: Evento }
  | { a: 'quieta'; j: Jugador; bueno: boolean; empujado: boolean }
  | { a: 'embocada'; j: Jugador; suma: number }
  | { a: 'caida'; j: Jugador; p: V3; /** se cayó por su propio tiro, no la tiró nadie */ sola: boolean }
  | { a: 'vuelve'; j: Jugador }
  | { a: 'empuje'; j: Jugador; por: 'gas' | 'tornado' | 'repele' | 'rampa' | 'bumper' | 'viento' | 'aspa' }
  | { a: 'rompe'; j: Jugador; p: V3; id: number }
  | { a: 'trabada'; j: Jugador }
  | { a: 'suelta'; j: Jugador } // Super Size en la boca del hoyo: no entra hasta que se le va el efecto
  | { a: 'limite'; j: Jugador }
  | { a: 'bloque'; j: Jugador; i: number; poder: IdPoder | null }
  | {
      a: 'poder';
      j: Jugador;
      id: IdPoder;
      otro?: Jugador;
      robado?: IdPoder;
      p?: V3;
      dir?: number;
      de?: V3;
      pid?: number;
      canje?: Lugar;
    }
  | { a: 'mudada'; j: Jugador }
  | { a: 'finHoyo' };

/** Un aviso listo para viajar por la red, con una foto de su jugador */
export type AvisoRed = Record<string, unknown> & {
  a: Aviso['a'];
  j: number;
  otro?: number;
  s: { g: number; p: V3; po: IdPoder[]; ti: Efectos };
};
export interface Foto {
  iC: number;
  iH: number;
  nHoyo: number;
  pares: number[];
  en: Entorno;
  j: {
    g: number;
    p: V3;
    po: IdPoder[];
    f: Jugador['fase'];
    e: boolean;
    s: boolean;
    t: number[];
    r: number;
    x: Efectos;
    re: number;
    us: number;
    ca: number;
  }[];
}

export const nombreGolpe = (g: number, par: number): string => {
  if (g === 1) {
    return '¡Golfazo!';
  }

  const d = g - par;
  if (d <= -3) {
    return '¡Albatros!';
  }

  if (d === -2) {
    return '¡Eagle!';
  }

  if (d === -1) {
    return '¡Birdie!';
  }

  if (d === 0) {
    return 'Par';
  }

  if (d === 1) {
    return 'Bogey';
  }

  if (d === 2) {
    return 'Doble bogey';
  }

  if (d === 3) {
    return 'Triple bogey';
  }

  return `${d} sobre el par`;
};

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
  private pausa = 0;
  private gen = 0;
  private nPuesto = 0;

  constructor(
    public cfg: Config,
    private alAvisar: (x: Aviso) => void,
    private pedirPlan: (q: PedidoPlan) => Promise<Plan>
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
  private avisar(x: Aviso) {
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
        previa: { p: { ...this.m.salida, y: this.m.salida.y + M.RB }, portal: -1 },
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
    j.previa = { p: { ...j.bola.p, y: j.bola.p.y - j.bola.r + M.RB }, portal: j.bola.portal };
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
    this.olvidar(j);
    golpear(j.bola, Math.cos(ang), -Math.sin(ang), Math.max(0.03, Math.min(1, fuerza)), mods);
    this.avisar({ a: 'golpe', j, fuerza });
  }

  private olvidar(j: Jugador) {
    j.bot.plan = null;
    j.bot.pide = false;
  }

  /** Tamaño que le toca según los efectos vigentes */
  private medir(j: Jugador) {
    const e = j.fase === 'rueda' && !j.empujado ? j.tiro : j.prox;
    const r = e.super ? M.RXL : e.fun ? M.RXS : M.RB;
    if (r === j.bola.r) {
      return;
    }

    const crece = r > j.bola.r;
    cambiarRadio(j.bola, r);
    if (crece && this.propio(j)) {
      despegar(this.m, j.bola);
    }
  }

  /** Avanza la partida un paso fijo de física */
  paso() {
    const dt = F.DT;
    const en = this.en;
    en.t += dt;
    for (const j of this.jug) {
      if (j.embocada && j.tCopa < T_COPA) {
        j.tCopa += dt;
        pasoCopa(copaCerca(this.m, j.bola.p), j.bola);
      }
    }

    if (this.estado !== 'juego') {
      return;
    }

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

    if (this.pausa > 0) {
      this.pausa -= dt;
      if (this.pausa <= 0 && this.cfg.turnos) {
        this.pasarTurno();
      }
    }

    for (const j of this.jug) {
      if (j.fase === 'listo') {
        if (j.tipo === 'bot' && j.poderes.length && (j.bot.pausa -= dt) <= 0) {
          j.bot.pausa = 3 + Math.random() * 6;
          if (Math.random() < 0.5) {
            this.poderBot(j);
          }
        }

        continue;
      }

      if (!this.propio(j)) {
        if (j.fase !== 'rueda' || !j.empujado) {
          j.reloj -= dt;
        }

        if (this.anfitrion && j.reloj < -8) {
          this.limite(j);
        }

        continue;
      }

      if (j.fase === 'rueda') {
        this.rodar(j);
      } else if (j.fase === 'cae') {
        j.tCae -= dt;
        if (j.tCae <= 0) {
          this.volver(j);
        }
      } else {
        if (!this.desalojar(j) && !(j.salio && this.quieta(j, dt))) {
          this.soplar(j);
        }

        if (this.puede(j)) {
          j.reloj -= dt;
          if (j.reloj <= 0) {
            this.limite(j);
            continue;
          }

          if (j.tipo === 'bot') {
            this.pensar(j, dt);
          }
        }
      }

      if (j.fase !== 'apunta' && !j.empujado && !this.cfg.turnos) {
        j.reloj = Math.max(0, j.reloj - dt);
      }
    }

    if (this.jug.every(j => j.fase === 'listo')) {
      this.terminar();
    }
  }

  private terminar() {
    if (this.estado !== 'juego') {
      return;
    }

    this.estado = 'finHoyo';
    this.turno = null;
    for (const j of this.jug) {
      j.tarjeta.push(j.golpes);
    }

    this.pares.push(this.m.par);
    this.avisar({ a: 'finHoyo' });
  }

  /** Lo que puede mover a una pelota quieta: gas, tornados, Unlovaball, y las aspas y los bloques móviles cuando le llegan */
  private quieta(j: Jugador, dt: number): boolean {
    const b = j.bola;
    const p = b.p;
    const t = this.en.t;
    const va = (por: 'gas' | 'tornado' | 'repele' | 'aspa', x: number, y: number, z: number) => {
      j.previa = { p: { ...p, y: p.y - b.r + M.RB }, portal: b.portal };
      j.fase = 'rueda';
      j.empujado = true;
      this.olvidar(j);
      empujar(b, x, y, z);
      b.espera = por === 'tornado' ? 0.7 : 0;
      this.avisar({ a: 'empuje', j, por });
      return true;
    };

    for (const q of this.en.tornados) {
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

    for (const q of this.en.repelen) {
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

    if (laEmpujan(this.m, b, t)) {
      // el golpe se lo da la física, con la velocidad del brazo
      if (j.libre > 4.5) {
        j.cadena = t;
      }

      j.libre = 0;
      if (t - j.cadena < 10) {
        return va('aspa', 0, 0, 0);
      }

      const l = lugarLibre(this.m, p.x, p.z, p.y - b.r);
      this.mudar(j, { p: l, portal: -1 });
      j.cadena = t;
      j.bot.pausa = 0.8;
      this.avisar({ a: 'vuelve', j });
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
  private soplar(j: Jugador) {
    const { en, m } = this;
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
    this.olvidar(j);
    empujar(b, 0, 0, 0);
    b.espera = 0;
    this.avisar({ a: 'empuje', j, por: 'viento' });
  }

  /** Le pusieron un bumper encima a una pelota quieta: sale rodando hacia el lado libre más cercano. Si después se cae, vuelve a la orilla del bumper y no adentro */
  private desalojar(j: Jugador): boolean {
    const m = this.m;
    const b = j.bola;
    const p = b.p;
    const pie = p.y - b.r;
    const q = this.en.puestos.find(
      q =>
        Math.hypot(p.x - q.p.x, p.z - q.p.z) < M.R_BUMPER + b.r - 0.03 &&
        Math.abs(pie - q.p.y) < M.ALTO_BUMPER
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
      if (!(Math.abs(y - pie) < 0.4) || this.ocupado(x, z, y, b.r)) {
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
      this.olvidar(j);
      empujar(b, dx * 3.2, 0, dz * 3.2);
      b.espera = 0;
      this.avisar({ a: 'empuje', j, por: 'bumper' });
      return true;
    }

    if (q.fijo) {
      return false;
    }

    for (let n = q.golpes; n < VIDAS; n++) {
      this.fisica(j, { tipo: 'puesto', p: { ...q.p }, id: q.id });
    }

    return true; // no hay adónde correrla: se rompe el bumper
  }

  private rodar(j: Jugador) {
    if (j.traba > 0) {
      if ((j.traba -= F.DT) <= 0) {
        this.soltar(j);
      }

      return;
    } // trabada en la boca del hoyo: nada la saca de ahí

    const r = paso(this.m, j.bola, this.en, e => this.fisica(j, e));
    const p = j.bola.p;
    for (let i = 0; i < this.bloques.length; i++) {
      const b = this.bloques[i];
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
        const d = this.m.datos;
        const dice = d.deCubo?.[i] ?? d.poderes;
        const L = ((dice ?? IDS) as IdPoder[]).filter(k => PODERES[k]);
        const s = this.jug.length > 1 || (this.cfg.prueba && dice) ? L : L.filter(k => PODERES[k].solo);
        const l = s.length ? s : IDS.filter(k => PODERES[k].solo);
        id = l[(Math.random() * l.length) | 0];
        j.poderes.push(id);
      }

      this.avisar({ a: 'bloque', j, i, poder: id });
    }

    // una XL no entra en el hoyo: queda trabada en la boca. Cuando se le va el efecto se achica, cae y recién ahí cuenta
    if (r === 'quieta' && enBoca(this.m, j.bola)) {
      j.traba = T_TRABA;
      this.avisar({ a: 'trabada', j });
      return;
    }

    if (r === 'rueda') {
      return;
    }

    // terminó en un lugar imposible: se corre al piso libre más cercano, y si es una rampa sigue rodando
    if (r === 'quieta' && acomodar(this.m, j.bola)) {
      j.bola.w = { x: 0, y: 0, z: 0 };
      if (j.corrida++ < 2 && enRampa(this.m, p)) {
        empujar(j.bola, 0, 0, 0);
        return;
      }
    }

    const emp = j.empujado;
    j.empujado = false;
    if (r === 'hoyo') {
      const suma = copaCerca(this.m, p).suma;
      j.golpes = Math.max(1, j.golpes) + suma;
      j.fase = 'listo';
      j.embocada = true;
      this.avisar({ a: 'embocada', j, suma });
      if (!emp || this.turno === j) {
        this.trasTiro(1.3);
      }
    } else if (r === 'caida') {
      j.fase = 'cae';
      j.tCae = 1;
      this.avisar({ a: 'caida', j, p: { ...p }, sola: !emp });
      j.empujado = emp;
    } else {
      j.bola.mods = {};
      j.fase = 'apunta';
      this.medir(j);
      j.bot.pausa = 0.7 + Math.random() * 2;
      const antes = distNav(this.m.nav, j.previa.p.x, j.previa.p.z);
      const ahora = distNav(this.m.nav, p.x, p.z);
      this.avisar({
        a: 'quieta',
        j,
        bueno: !emp && ((ahora < 3.2 && antes > 6) || antes - ahora > 14),
        empujado: emp
      });
      if (!emp) {
        this.trasTiro(0.7);
      }
    }
  }

  /** Se le terminó Super Size arriba del hoyo */
  private soltar(j: Jugador) {
    j.traba = 0;
    j.tiro.super = j.prox.super = false;
    this.medir(j);
    this.avisar({ a: 'suelta', j });
  }

  private fisica(j: Jugador, e: Evento) {
    this.avisar({ a: 'fisica', j, e });
    if (e.tipo === 'puesto') {
      this.golpePuesto(j, e.id);
    }
  }

  /** Los bumpers puestos por jugadores tienen tres vidas */
  private golpePuesto(j: Jugador, id: number) {
    const i = this.en.puestos.findIndex(p => p.id === id);
    const q = this.en.puestos[i];
    if (q && !q.fijo && ++q.golpes >= VIDAS) {
      this.en.puestos.splice(i, 1);
      this.avisar({ a: 'rompe', j, p: q.p, id });
    }
  }

  private trasTiro(s: number) {
    if (this.cfg.turnos && this.jug.some(j => j.fase !== 'listo')) {
      this.pausa = s;
    }
  }

  private volver(j: Jugador) {
    const emp = j.empujado;
    j.empujado = false;
    const q = { x: j.previa.p.x, y: j.previa.p.y - M.RB, z: j.previa.p.z };
    const l = emp && barrido(this.m, q.x, q.z, q.y) ? lugarLibre(this.m, q.x, q.z, q.y) : q; // la tiró un aspa: vuelve cerca, donde el aspa no llega
    j.bola = nuevaBola(l, j.i);
    j.bola.portal = l === q ? j.previa.portal : -1;
    j.fase = 'apunta';
    this.medir(j);
    if (this.en.rafagas.length) {
      j.soplos = 9;
    }

    j.bot.pausa = 0.8;
    this.avisar({ a: 'vuelve', j });
    if (!emp) {
      this.trasTiro(0.5);
    }
  }

  /** Se le acabó el reloj (o se fue) sin embocar */
  private limite(j: Jugador) {
    j.golpes = sinTiempo(j.golpes, this.m.par);
    j.fase = 'listo';
    j.salio = false;
    this.avisar({ a: 'limite', j });
    this.trasTiro(1.2);
  }

  /* ---- poderes ---- */
  /** Ya terminó el hoyo y espera al resto: puede seguir usando los poderes que afectan a los demás */
  esperando(j: Jugador) {
    return this.estado === 'juego' && j.fase === 'listo';
  }

  /** Con quién se puede cambiar de lugar: rivales con la pelota quieta y ya en juego */
  canjeables(j: Jugador) {
    return this.jug.filter(q => q !== j && q.fase === 'apunta' && q.salio);
  }

  /** Metros que le faltan por el camino de la cancha */
  falta(j: Jugador) {
    return distNav(this.m.nav, j.bola.p.x, j.bola.p.z);
  }

  private lugarDe(j: Jugador): Lugar {
    const b = j.bola;
    return { p: { x: b.p.x, y: b.p.y - b.r, z: b.p.z }, portal: b.portal };
  }

  /** Deja la pelota quieta en el lugar de otra, con su propio tamaño */
  private mudar(j: Jugador, l: Lugar) {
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
    this.medir(j);
    this.olvidar(j);
  }

  motivoNo(j: Jugador, id: IdPoder): string {
    const P = PODERES[id];
    const fuera = this.esperando(j);
    if (fuera && (P.clase === 'personal' || id === 'swap')) {
      return 'Ya terminaste este hoyo: guardalo para el próximo.';
    }

    if (!fuera && !this.puede(j)) {
      return this.cfg.turnos
        ? 'Se usa en tu turno, antes de tirar, o cuando ya embocaste.'
        : 'Se usa con la pelota quieta, o cuando ya embocaste.';
    }

    if (id === 'rewind') {
      return j.hist.length ? '' : 'Todavía no hiciste ningún tiro en este hoyo.';
    }

    if (id === 'steal') {
      return this.jug.some(q => q !== j && q.poderes.length) ? '' : 'Ningún rival tiene poderes ahora.';
    }

    if (id === 'swap') {
      return this.canjeables(j).length ? '' : 'Ningún rival tiene la pelota quieta en la cancha.';
    }

    if (id === 'walls') {
      return this.en.moco ? 'Las paredes ya están pegajosas.' : '';
    }

    if (id === 'ice') {
      return this.en.hielo ? 'El piso ya está congelado.' : '';
    }

    if (id === 'unlova') {
      if (j.repele > 0) {
        return 'Ya está activo.';
      }

      if (this.jug.length > 1) {
        return '';
      }

      return 'No hay rivales.';
    }

    if (P.clase === 'personal' && !P.pide) {
      return j.prox[id as Efecto] ? 'Ya está activo.' : '';
    }

    if (P.clase === 'grupal') {
      return this.rivales(j).length ? '' : 'No quedan rivales jugando este hoyo.';
    }

    return '';
  }

  usar(j: Jugador, k: number, op: OpPoder = {}): boolean {
    const id = j.poderes[k];
    if (!id || this.motivoNo(j, id)) {
      return false;
    }

    const P = PODERES[id];
    if (P.pide === 'punto' && (!op.p || this.motivoNoLugar(j, id, op.p.x, op.p.z))) {
      return false;
    }

    if (P.pide === 'viento' && (op.dir === undefined || !op.p)) {
      return false;
    }

    if (
      P.pide === 'rival' &&
      !(op.otro && (id === 'swap' ? this.canjeables(j).includes(op.otro) : op.otro.poderes.length))
    ) {
      return false;
    }

    j.poderes.splice(k, 1);
    let robado: IdPoder | undefined;
    let canje: Lugar | undefined;
    const de = { ...j.bola.p };
    if (id === 'steal') {
      const l = op.otro!.poderes;
      robado = l.splice((Math.random() * l.length) | 0, 1)[0];
      j.poderes.push(robado);
    }

    if (id === 'swap') {
      const q = op.otro!;
      const b = this.lugarDe(q);
      canje = this.lugarDe(j);
      this.mudar(j, b);
      this.mudar(q, canje);
    }

    const pid = op.id ?? j.i * 1000 + ++this.nPuesto;
    this.aplicar(j, id, { ...op, id: pid });
    if (id === 'rewind') {
      const h = j.hist.pop()!;
      j.bola = nuevaBola({ x: h.p.x, y: h.p.y - M.RB, z: h.p.z }, j.i);
      j.bola.portal = h.portal;
      j.golpes = Math.max(0, j.golpes - 1);
      j.salio = j.golpes > 0;
      this.medir(j);
    }

    const copa = id === 'teleport' && this.enCopa(op.p!.x, op.p!.z);
    if (id === 'teleport') {
      const q = copa || op.p!;
      const y = copa ? copa.y : suelo(this.m, q.x, q.z);
      const r = j.bola.r;
      j.bola = nuevaBola({ x: q.x, y, z: q.z }, j.i);
      j.bola.r = r;
      j.bola.p.y = !copa ? y + r : r > M.RH ? y + Math.sqrt(r * r - M.RH * M.RH) : y - r;
      j.salio = true;
    } // en el hoyo aparece ya adentro: un aspa que pase por encima no se la lleva

    this.olvidar(j);
    this.avisar({ a: 'poder', j, id, otro: op.otro, robado, p: op.p, dir: op.dir, de, pid, canje });
    if (copa || (id === 'teleport' && enRampa(this.m, j.bola.p))) {
      j.previa = { p: { ...j.bola.p, y: j.bola.p.y - j.bola.r + M.RB }, portal: -1 };
      j.corrida = 0;
      j.fase = 'rueda';
      j.empujado = true;
      empujar(j.bola, 0, 0, 0);
      this.avisar({ a: 'empuje', j, por: 'rampa' });
      if (copa && enBoca(this.m, j.bola)) {
        j.traba = T_TRABA;
        this.avisar({ a: 'trabada', j });
      }
    } // sobre una rampa no se queda quieta, y en el hoyo cae y cuenta (si está XL, queda trabada en la boca)

    return true;
  }

  /** Efecto sobre el estado compartido (también para poderes que llegan por la red) */
  aplicar(j: Jugador, id: IdPoder, op: OpPoder = {}) {
    const en = this.en;
    const t = en.t;
    const p = op.p && { x: op.p.x, y: alturaEn(this.m, op.p.x, op.p.z), z: op.p.z };
    if (p && p.y !== p.y) {
      p.y = op.p!.y;
    }

    switch (id) {
      case 'rewind':
      case 'teleport':
      case 'steal':
      case 'swap':
        return;
      case 'ghost':
      case 'magnet':
      case 'steady':
      case 'chip':
        j.prox[id] = true;
        return;
      case 'unlova':
        j.repele = T_REPELE;
        return;
      case 'bumper':
      case 'negro':
        en.puestos.push({ id: op.id!, tipo: id, p: p!, golpes: 0, de: j.i } as Puesto);
        break;
      case 'tornado':
        en.tornados.push({ p: p!, t0: t, fin: t + T_TORNADO, de: j.i });
        break;
      case 'wind':
        en.rafagas.push({
          dx: Math.cos(op.dir!),
          dz: -Math.sin(op.dir!),
          fuerza: F_VIENTO,
          fin: t + T_VIENTO,
          de: j.i,
          ...(op.p ? { x: op.p.x, z: op.p.z } : {})
        });
        for (const q of this.jug) {
          q.aire = q.soplos = 0;
        }

        break;
      case 'walls':
        en.moco = true;
        break;
      case 'ice':
        en.hielo = true;
        break;
      case 'gas':
        for (const q of this.rivales(j)) {
          q.gas = T_GAS;
          q.tGas = 0.8 + Math.random() * 1.5;
        }

        return;
      default:
        for (const q of this.rivales(j)) {
          q.prox[id] = true;
          if (id === 'super') {
            q.prox.fun = false;
          }

          if (id === 'fun') {
            q.prox.super = false;
          }

          if (q.fase === 'apunta') {
            this.medir(q);
          }

          this.olvidar(q);
        }

        return;
    }

    for (const q of this.jug) {
      if (q.fase === 'apunta') {
        this.olvidar(q);
      }
    }
  }

  private ocupado(x: number, z: number, y: number, r: number) {
    return ocupado(
      this.m,
      this.en.puestos.map(q => q.p),
      x,
      z,
      y,
      r
    );
  }

  /** El hoyo que está justo ahí, con un margen en el borde donde una pelota no se podría sostener */
  private enCopa(x: number, z: number): V3 | undefined {
    return this.m.hoyos.find(h => Math.hypot(h.x - x, h.z - z) < M.RH + 0.06);
  }

  /** Por dónde se llega derecho a cada copa. Se rehace cuando se pone o se rompe un bumper */
  private entradas(): Entradas[] {
    const k = `${this.gen}/${this.en.puestos.map(q => q.id).join()}`;
    if (this.hEntradas?.k !== k) {
      this.hEntradas = {
        k,
        l: entradas(
          this.m,
          this.en.puestos.map(q => q.p)
        )
      };
    }

    return this.hEntradas.l;
  }

  private hEntradas: { k: string; l: Entradas[] } | null = null;

  /** Por qué no se puede apuntar un poder a (x, z). Vacío = se puede. Vale cualquier parte de la cancha: al lado del hoyo, en la salida o arriba de una pelota. Solo hace falta que entre y que no tape una copa (ver copa.ts) */
  motivoNoLugar(j: Jugador, id: IdPoder, x: number, z: number): string {
    const m = this.m;
    const y = alturaEn(m, x, z);
    const l = (p: { x: number; z: number }, d: number) => Math.hypot(p.x - x, p.z - z) < d;
    if (y !== y) {
      return 'Tiene que ir sobre la cancha';
    }

    if (id === 'tornado') {
      return m.hoyos.some(h => pisaTornado(h, x, z)) ? 'Taparía el hoyo' : '';
    }

    if (id !== 'teleport') {
      if (this.ocupado(x, z, y, M.R_BUMPER - 0.01)) {
        return 'Ahí no entra';
      }

      if (bumperTapa(this.entradas(), x, z)) {
        return 'Taparía el hoyo';
      }

      return '';
    }

    if (Math.hypot(j.bola.p.x - x, j.bola.p.z - z) > RANGO_TELE) {
      return 'Está fuera de tu alcance';
    }

    const h = this.enCopa(x, z);
    if (h) {
      return this.en.puestos.some(q => Math.hypot(q.p.x - h.x, q.p.z - h.z) < M.R_BUMPER + j.bola.r)
        ? 'Hay algo tapando el hoyo'
        : '';
    } // adentro del hoyo, sí: va justo al centro

    return this.ocupado(x, z, y, j.bola.r + 0.04) ||
      m.trampolines.some(t => l(t, M.R_TRAMPOLIN + 0.1)) ||
      m.portales.some(t => l(t, M.R_PORTAL + 0.1)) ||
      !(distNav(m.nav, x, z) < Infinity)
      ? 'Ese lugar está ocupado'
      : '';
  }

  /** El punto exacto que se apunta y, si ahí no se puede, por qué. No se corre solo a ningún lado: el lugar lo elige quien juega.
      Teleport apunta hasta donde llega su círculo y, adentro del hoyo, va al centro */
  lugar(j: Jugador, id: IdPoder, q: V3): { p: V3; mal: string } {
    let { x, z } = q;
    const b = j.bola.p;
    const d = Math.hypot(x - b.x, z - b.z);
    if (id === 'teleport' && d > RANGO_TELE - 0.02) {
      const k = (RANGO_TELE - 0.02) / d;
      x = b.x + (x - b.x) * k;
      z = b.z + (z - b.z) * k;
    }

    const mal = this.motivoNoLugar(j, id, x, z);
    const h = !mal && id === 'teleport' && this.enCopa(x, z);
    const y = alturaEn(this.m, x, z);
    return { p: h ? { ...h } : { x, y: y === y ? y : q.y, z }, mal };
  }

  /** Los bots son más educados: no tapan la salida, el hoyo, un mecanismo ni el único camino */
  private estorba(id: IdPoder, x: number, z: number): boolean {
    const m = this.m;
    const l = (p: { x: number; z: number }, d: number) => Math.hypot(p.x - x, p.z - z) < d;
    const torn = id === 'tornado';
    const R = M.R_BUMPER;
    if (l(m.salida, torn ? 3 : 1.4) || m.hoyos.some(h => l(h, torn ? 2.4 : 1.4))) {
      return true;
    }

    if (torn) {
      return false;
    }

    if (
      this.jug.some(q => q.fase !== 'listo' && q.salio && l(q.bola.p, R + 0.4)) ||
      m.portales.some(p => l(p, R + 1)) ||
      m.trampolines.some(p => l(p, R + 1)) ||
      m.aspas.some(a => l(a, a.largo + R + 0.2)) ||
      m.moviles.some(b => l(b, R + Math.hypot(b.mx, b.mz) + Math.max(b.w, b.d) / 2))
    ) {
      return true;
    }

    const n = navegar(m, [...this.en.puestos.map(q => q.p), { x, z }]);
    return (
      !(distNav(n, m.salida.x, m.salida.z) < Infinity) ||
      this.jug.some(q => q.fase === 'apunta' && !(distNav(n, q.bola.p.x, q.bola.p.z) < Infinity))
    );
  }

  /* ---- bots ---- */
  private pensar(j: Jugador, dt: number) {
    const b = j.bot;
    b.pausa -= dt;
    if (b.pausa > 0) {
      return;
    }

    if (!b.pide) {
      if (j.poderes.length && Math.random() < 0.55 && this.poderBot(j)) {
        b.pausa = 1;
        return;
      }

      b.pide = true;
      b.t = this.en.t + 1;
      const gen = this.gen;
      const g = j.golpes;
      const pos = { ...j.bola.p };
      const bola = copiaBola(j.bola);
      const en = copiaEntorno(this.en);
      en.t = b.t;
      this.pedirPlan({
        cancha: this.cfg.canchas[this.iC],
        hoyo: this.iH,
        bola,
        mods: this.mods(j),
        entorno: en,
        error: { ang: ERROR.ang * j.mano, fuerza: ERROR.fuerza * j.mano },
        visto: j.hist
          .map(q => q.p)
          .filter((q, i, l) => !i || Math.hypot(q.x - l[i - 1].x, q.z - l[i - 1].z) > 0.05)
          .slice(-20)
      }).then(p => {
        if (
          gen === this.gen &&
          j.golpes === g &&
          b.pide &&
          Math.hypot(pos.x - j.bola.p.x, pos.z - j.bola.p.z) < 0.05
        ) {
          b.plan = p;
        }
      });
      return;
    }

    if (!b.plan) {
      if (this.en.t > b.t + 6) {
        b.pide = false;
      }

      return;
    }

    const c = this.m.ciclo;
    if (this.en.t > b.t + dt) {
      if (!c) {
        b.t = this.en.t;
      } else {
        while (b.t < this.en.t) {
          b.t += c;
        }
      }
    } // espera que lo que se mueve vuelva a esa posición

    if (this.en.t < b.t - dt / 2) {
      return;
    }

    const p = b.plan;
    const e = j.prox;
    const k =
      j.mano * (e.steady ? 0.35 : 1) * (e.twisted ? 4 : 1) * (e.guess ? 2.4 : 1) * (e.reversi ? 1.5 : 1);
    const ang =
      p.ang + normal() * ERROR.ang * k + (e.toomany ? tresMiras(this.en.t)[(Math.random() * 3) | 0] : 0);
    this.disparar(
      j,
      ang,
      p.fuerza * (1 + Math.max(-0.3, Math.min(0.3, normal() * ERROR.fuerza * j.mano * (e.guess ? 2.4 : 1))))
    );
  }

  private poderBot(j: Jugador): boolean {
    const m = this.m;
    const nav = m.nav;
    const b = j.bola.p;
    const d = distNav(nav, b.x, b.z);
    const riv = this.rivales(j);
    const azar = () => {
      const c = m.caja;
      return { x: c.x0 + Math.random() * (c.x1 - c.x0), y: 0, z: c.z0 + Math.random() * (c.z1 - c.z0) };
    };

    const uno = <T>(l: T[]) => l[(Math.random() * l.length) | 0];
    for (const k of j.poderes.map((_, i) => i).sort(() => Math.random() - 0.5)) {
      const id = j.poderes[k];
      if (this.motivoNo(j, id)) {
        continue;
      }

      switch (id) {
        case 'magnet':
          if (d > 16) {
            continue;
          }

          break;
        case 'ghost':
        case 'chip':
          if (d < 9) {
            continue;
          }

          break;
        case 'rewind': {
          const h = j.hist[j.hist.length - 1].p;
          if (distNav(nav, h.x, h.z) - d > 4) {
            continue;
          }

          break;
        }
        case 'unlova':
          if (!riv.some(q => Math.hypot(q.bola.p.x - b.x, q.bola.p.z - b.z) < 7) && Math.random() < 0.8) {
            continue;
          }

          break;
        case 'steal':
          return this.usar(j, k, { otro: uno(this.jug.filter(q => q !== j && q.poderes.length)) });
        case 'swap': {
          const q = this.canjeables(j).sort((a, b) => this.falta(a) - this.falta(b))[0];
          if (d - this.falta(q) < 5) {
            continue;
          }

          return this.usar(j, k, { otro: q });
        }
        case 'teleport': {
          let mejor: V3 | null = null;
          let dm = d - 5;
          for (let n = 0; n < 60; n++) {
            const a = Math.random() * 6.283;
            const r = RANGO_TELE * Math.sqrt(Math.random());
            const p = { x: b.x + Math.cos(a) * r, y: 0, z: b.z + Math.sin(a) * r };
            if (suelo(m, p.x, p.z) !== suelo(m, p.x, p.z)) {
              continue;
            }

            const q = distNav(nav, p.x, p.z);
            if (q < dm && !this.motivoNoLugar(j, id, p.x, p.z)) {
              dm = q;
              mejor = p;
            }
          }

          if (!mejor) {
            continue;
          }

          return this.usar(j, k, { p: mejor });
        }
        case 'wind': {
          if (!riv.length) {
            continue;
          }

          const q = uno(riv).bola.p;
          const h = m.hoyos[0];
          const a = Math.atan2(-(q.z - h.z), q.x - h.x) + (Math.random() - 0.5) * 1.6;
          const l = 1.5 + Math.random() * 3;
          return this.usar(j, k, {
            dir: a,
            p: { x: q.x - Math.cos(a) * l, y: q.y, z: q.z + Math.sin(a) * l }
          });
        }
        case 'bumper':
        case 'negro':
        case 'tornado': {
          const q = riv.length ? uno(riv).bola.p : b;
          for (let n = 0; n < 14; n++) {
            const p =
              n < 9
                ? { x: q.x + (Math.random() - 0.5) * 9, y: 0, z: q.z + (Math.random() - 0.5) * 9 }
                : azar();
            if (this.motivoNoLugar(j, id, p.x, p.z) || this.estorba(id, p.x, p.z)) {
              continue;
            }

            return this.usar(j, k, { p });
          }

          continue;
        }
      }

      return this.usar(j, k);
    }

    return false;
  }

  /* ---- red ---- */
  empacar(a: Aviso & { j: Jugador }): AvisoRed {
    const o = (a as { otro?: Jugador }).otro;
    return {
      ...a,
      j: a.j.i,
      ...(o ? { otro: o.i } : {}),
      s: { g: a.j.golpes, p: { ...a.j.bola.p }, po: [...a.j.poderes], ti: { ...a.j.tiro } }
    } as unknown as AvisoRed;
  }

  /** Aplica lo que hizo un jugador que se simula en otra computadora */
  recibir(r: AvisoRed) {
    const j = this.jug[r.j];
    if (
      !j ||
      this.estado === 'finHoyo' ||
      (this.propio(j) && r.a !== 'limite') ||
      (j.fase === 'listo' && r.a !== 'poder')
    ) {
      return;
    }

    if (r.a !== 'trabada') {
      j.traba = 0;
    }

    if ((!this.propio(j) && j.fase !== 'listo') || r.a === 'poder') {
      if (j.fase !== 'listo') {
        j.golpes = r.s.g;
      }

      j.poderes = r.s.po;
      j.bola.p = { ...r.s.p };
    }

    const otro = r.otro === undefined ? undefined : this.jug[r.otro];
    switch (r.a) {
      case 'golpe':
        j.fase = 'rueda';
        j.salio = true;
        j.empujado = false;
        j.tiro = r.s.ti;
        j.prox = {};
        break;
      case 'empuje':
        j.fase = 'rueda';
        j.empujado = j.salio = true;
        break;
      case 'quieta':
      case 'vuelve':
      case 'mudada':
        j.salio ||= r.a === 'mudada';
        j.fase = 'apunta';
        j.empujado = false;
        j.bola.v = { x: 0, y: 0, z: 0 };
        this.medir(j);
        break;
      case 'trabada':
        j.traba = T_TRABA;
        break;
      case 'suelta':
        j.traba = 0;
        j.tiro.super = j.prox.super = false;
        this.medir(j);
        break;
      case 'embocada':
        j.fase = 'listo';
        j.embocada = true;
        j.traba = 0;
        break;
      case 'caida':
        j.fase = 'cae';
        break;
      case 'limite':
        j.golpes = r.s.g;
        j.fase = 'listo';
        j.salio = false;
        break;
      case 'bloque': {
        const b = this.bloques[r.i as number];
        if (b) {
          b.vuelve = T_BLOQUE;
        }

        break;
      }
      case 'fisica': {
        const e = r.e as Evento;
        if (e.tipo === 'puesto') {
          this.golpePuesto(j, e.id);
        }

        break;
      }
      case 'rompe':
        return; // ya se rompió al contar el golpe
      case 'poder': {
        if (r.robado && otro) {
          const k = otro.poderes.indexOf(r.robado as IdPoder);
          if (k >= 0) {
            otro.poderes.splice(k, 1);
          }
        }

        this.aplicar(j, r.id as IdPoder, {
          p: r.p as V3 | undefined,
          dir: r.dir as number | undefined,
          id: r.pid as number
        });
        if (r.id === 'teleport' || r.id === 'swap') {
          j.salio = true;
          this.medir(j);
        }

        if (r.id === 'rewind') {
          j.salio = j.golpes > 0;
        }

        if (r.id === 'swap' && otro) {
          this.canjear(otro, r.canje as Lugar);
        }

        break;
      }
    }

    this.avisar({ ...r, j, otro } as unknown as Aviso);
  }

  /** Llegó por la red que alguien cambió de lugar con esta pelota. Si es de este equipo y mientras tanto tiró, ese tiro no cuenta: el cambio fue antes. Quien la simula avisa dónde quedó, y así todos ven lo mismo */
  private canjear(q: Jugador, l: Lugar) {
    if (q.fase === 'listo') {
      return;
    }

    if (!this.propio(q)) {
      this.mudar(q, l);
      return;
    }

    if (q.fase !== 'apunta' && !q.empujado) {
      q.golpes = Math.max(0, q.golpes - (q.fase === 'cae' ? 2 : 1));
      q.hist.pop();
    }

    this.mudar(q, l);
    this.avisar({ a: 'mudada', j: q });
  }

  /** Alguien se desconectó */
  retirar(j: Jugador) {
    if (j.fase !== 'listo') {
      this.limite(j);
    }
  }

  foto(): Foto {
    return {
      iC: this.iC,
      iH: this.iH,
      nHoyo: this.nHoyo,
      pares: this.pares,
      en: copiaEntorno(this.en),
      j: this.jug.map(j => ({
        g: j.golpes,
        p: j.bola.p,
        po: j.poderes,
        f: j.fase,
        e: j.embocada,
        s: j.salio,
        t: j.tarjeta,
        r: j.reloj,
        x: j.prox,
        re: j.repele,
        us: j.usados,
        ca: j.caidas
      }))
    };
  }

  /** Pone la partida en el punto de una foto (quien entra a mirar) */
  desdeFoto(f: Foto) {
    this.nHoyo = f.nHoyo;
    this.pares = [...f.pares];
    this.iniciarHoyo(f.iC, f.iH);
    this.en = copiaEntorno(f.en);
    f.j.forEach((q, i) => {
      const j = this.jug[i];
      Object.assign(j, {
        golpes: q.g,
        poderes: q.po,
        fase: q.f,
        embocada: q.e,
        salio: q.s,
        tarjeta: [...q.t],
        reloj: q.r,
        prox: { ...q.x },
        repele: q.re,
        usados: q.us,
        caidas: q.ca
      });
      j.bola.p = { ...q.p };
      this.medir(j);
    });
  }

  /** Igual total, mismo puesto; el siguiente se saltea (1.º, 1.º, 3.º) */
  /** Hasta tres premios para el cierre, cada uno para una persona distinta y solo si nadie la empató */
  premios(): { id: 'uno' | 'reloj' | 'mago' | 'vacio' | 'hoyo'; nombre: string; j: Jugador; dato: string }[] {
    const J = this.jug;
    const r: ReturnType<Partida['premios']> = [];
    const dar = (
      id: 'uno' | 'reloj' | 'mago' | 'vacio' | 'hoyo',
      nombre: string,
      min: number,
      v: (j: Jugador) => number,
      dato: (n: number, j: Jugador) => string
    ) => {
      if (r.length >= 3) {
        return;
      }

      const l = J.map(j => ({ j, n: v(j) }));
      const mx = Math.max(...l.map(q => q.n));
      const g = l.filter(q => q.n === mx);
      if (mx < min || g.length > 1 || r.some(q => q.j === g[0].j)) {
        return;
      }

      r.push({ id, nombre, j: g[0].j, dato: dato(mx, g[0].j) });
    };

    dar(
      'uno',
      'De una',
      1,
      j => j.tarjeta.filter(g => g === 1).length,
      n => (n === 1 ? 'un hoyo en 1' : `${n} hoyos en 1`)
    );
    dar(
      'mago',
      'Truquero',
      2,
      j => j.usados,
      n => `usó ${n} poderes`
    );
    dar(
      'vacio',
      'Paracaidista',
      2,
      j => j.caidas,
      n => `${n} caídas al vacío`
    );
    dar(
      'reloj',
      'Relojito',
      3,
      j => j.tarjeta.filter((g, i) => g <= this.pares[i]).length,
      n => `${n} hoyos en par o menos`
    );
    dar(
      'hoyo',
      'Golpe de gracia',
      2,
      j => Math.max(...j.tarjeta.map((g, i) => this.pares[i] - g)),
      (n, j) => `hoyo ${j.tarjeta.findIndex((g, i) => this.pares[i] - g === n) + 1}, ${n} bajo el par`
    );
    return r;
  }

  posiciones() {
    const l = this.jug
      .map(j => ({ j, total: j.tarjeta.reduce((a, b) => a + b, 0), puesto: 1 }))
      .sort((a, b) => a.total - b.total || a.j.i - b.j.i);
    for (const x of l) {
      x.puesto = 1 + l.filter(y => y.total < x.total).length;
    }

    return l;
  }
}
