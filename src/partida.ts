import { CANCHAS } from './canchas';
import { compilar, distNav, distSeg, espejar, alturaPiso, navegar, M, type Mundo } from './mundo';
import { acomodar, copiaBola, golpear, nuevaBola, paso, F, type Entorno } from './fisica';
import { ERROR, normal, type Plan } from './bot';
import { IDS, MAX_PODERES, PODERES, type IdPoder } from './poderes';
import type { Bola, Evento, Mods, V3 } from './tipos';

export const MAX_GOLPES = 10, HOYOS = 6, T_BLOQUE = 12;
export const relojHoyo = (par: number) => 60 + par * 20;

export type Tipo = 'humano' | 'bot' | 'remoto';
export interface Ficha { nombre: string; color: number; tipo: Tipo; red?: string }
export interface Efectos { fantasma: boolean; turbo: boolean; iman: boolean; chicle: boolean; trompo: boolean; triple: boolean; ciegas: boolean }
const sinEfectos = (): Efectos => ({ fantasma: false, turbo: false, iman: false, chicle: false, trompo: false, triple: false, ciegas: false });

export interface Jugador extends Ficha {
  i: number;
  bola: Bola; previa: { p: V3; portal: number };
  fase: 'apunta' | 'rueda' | 'cae' | 'listo';
  golpes: number; tarjeta: number[]; reloj: number; poderes: IdPoder[];
  /** efectos que se consumen en el próximo tiro, y los del tiro en curso */
  prox: Efectos; tiro: Efectos;
  salio: boolean; embocada: boolean; tCae: number;
  /** puntería del bot: 1 = muy buena, 2 = floja */
  mano: number;
  bot: { plan: Plan | null; pide: boolean; t: number; pausa: number };
}
export interface PedidoPlan { cancha: number; hoyo: number; espejo: boolean; bola: Bola; mods: Mods; entorno: Entorno; error: { ang: number; fuerza: number }; turbo: boolean }
export interface CanchaElegida { i: number; espejo: boolean }
export interface Config { modo: 'casual' | 'torneo'; canchas: CanchaElegida[]; jugadores: Ficha[]; turnos: boolean; demo?: boolean; semilla?: number }

export type Aviso =
  | { a: 'hoyo' } | { a: 'juego' } | { a: 'turno'; j: Jugador } | { a: 'golpe'; j: Jugador; fuerza: number }
  | { a: 'fisica'; j: Jugador; e: Evento } | { a: 'quieta'; j: Jugador; bueno: boolean } | { a: 'embocada'; j: Jugador } | { a: 'caida'; j: Jugador; p: V3 } | { a: 'vuelve'; j: Jugador }
  | { a: 'limite'; j: Jugador; tiempo: boolean } | { a: 'bloque'; j: Jugador; i: number; poder: IdPoder | null }
  | { a: 'poder'; j: Jugador; id: IdPoder; otro?: Jugador; robado?: IdPoder; p?: V3 } | { a: 'finHoyo' };

/** Un aviso listo para viajar por la red, con una foto de su jugador */
export type AvisoRed = Record<string, unknown> & { a: Aviso['a']; j: number; otro?: number; s: { g: number; p: V3; po: IdPoder[]; ti: Efectos } };
export interface Foto { iC: number; iH: number; nHoyo: number; pares: number[]; moco: boolean; extra: V3[]; j: { g: number; p: V3; po: IdPoder[]; f: Jugador['fase']; e: boolean; s: boolean; t: number[]; r: number }[] }

export const nombreGolpe = (g: number, par: number): string => {
  if (g === 1) return '¡Hoyo en uno!';
  const d = g - par; return d <= -3 ? '¡Albatros!' : d === -2 ? '¡Eagle!' : d === -1 ? '¡Birdie!' : d === 0 ? 'Par' : d === 1 ? 'Bogey' : d === 2 ? 'Doble bogey' : d === 3 ? 'Triple bogey' : `${d} sobre el par`;
};

export class Partida {
  m!: Mundo; jug: Jugador[]; iC = 0; iH = 0; nHoyo = 0; pares: number[] = [];
  en: Entorno = { t: 0, extra: [], moco: false };
  estado: 'intro' | 'juego' | 'finHoyo' = 'intro';
  bloques: { p: V3; vuelve: number }[] = [];
  duenos: number[] = [];               // quién puso cada bumper extra
  turno: Jugador | null = null;
  /** en línea, el anfitrión corta a quien dejó de responder */
  anfitrion = false;
  private orden: Jugador[] = []; private pausa = 0; private gen = 0;

  constructor(public cfg: Config, private avisar: (x: Aviso) => void, private pedirPlan: (q: PedidoPlan) => Promise<Plan>) {
    this.jug = cfg.jugadores.map((f, i) => ({ ...f, i, bola: nuevaBola({ x: 0, y: 0, z: 0 }), previa: { p: { x: 0, y: 0, z: 0 }, portal: -1 }, fase: 'apunta', golpes: 0, tarjeta: [], reloj: 0, poderes: [], prox: sinEfectos(), tiro: sinEfectos(), salio: false, embocada: false, tCae: 0, mano: 1.1 + Math.random() * .9, bot: { plan: null, pide: false, t: 0, pausa: 0 } }));
  }
  get cancha() { return CANCHAS[this.cfg.canchas[this.iC].i]; }
  get datos() { return this.cancha.hoyos[this.iH]; }
  get ultimoHoyo() { return this.iH === HOYOS - 1; }
  get ultimaCancha() { return this.iC === this.cfg.canchas.length - 1; }
  rivales(j: Jugador) { return this.jug.filter(q => q !== j && q.fase !== 'listo'); }
  propio(j: Jugador) { return j.tipo !== 'remoto'; }

  iniciarHoyo(iC = this.iC, iH = this.iH) {
    this.iC = iC; this.iH = iH; this.gen++;
    const c = this.cfg.canchas[iC], d = CANCHAS[c.i].hoyos[iH]; this.m = compilar(c.espejo ? espejar(d) : d);
    this.en = { t: 0, extra: [], moco: false }; this.duenos = []; this.bloques = this.m.bloques.map(p => ({ p, vuelve: 0 }));
    for (const j of this.jug) Object.assign(j, { bola: nuevaBola(this.m.salida), previa: { p: { ...this.m.salida }, portal: -1 }, fase: 'apunta', golpes: 0, reloj: relojHoyo(this.m.par), prox: sinEfectos(), tiro: sinEfectos(), salio: false, embocada: false, bot: { plan: null, pide: false, t: 0, pausa: .6 + Math.random() * 2.2 } });
    const n = this.jug.length, k = this.nHoyo % n; this.orden = [...this.jug.slice(k), ...this.jug.slice(0, k)];
    this.turno = null; this.pausa = 0; this.estado = 'intro'; this.avisar({ a: 'hoyo' });
  }
  empezar() { if (this.estado !== 'intro') return; this.estado = 'juego'; this.avisar({ a: 'juego' }); if (this.cfg.turnos) this.pasarTurno(); }
  siguienteHoyo() { this.nHoyo++; if (this.ultimoHoyo) { this.iC++; this.iH = 0; } else this.iH++; this.iniciarHoyo(); }

  /** ¿Puede tirar ahora? */
  puede(j: Jugador) { return this.estado === 'juego' && j.fase === 'apunta' && (!this.cfg.turnos || this.turno === j) && this.pausa <= 0; }

  private pasarTurno() {
    const i = this.turno ? this.orden.indexOf(this.turno) : -1;
    for (let k = 1; k <= this.orden.length; k++) { const j = this.orden[(i + k) % this.orden.length]; if (j.fase !== 'listo') { this.turno = j; this.pausa = 0; j.bot.pausa = .8; this.avisar({ a: 'turno', j }); return; } }
  }

  mods(j: Jugador): Mods { return { fantasma: j.prox.fantasma, iman: j.prox.iman, chicle: j.prox.chicle }; }
  disparar(j: Jugador, ang: number, fuerza: number) {
    if (!this.puede(j)) return;
    j.previa = { p: { ...j.bola.p }, portal: j.bola.portal }; j.tiro = j.prox; j.prox = sinEfectos(); j.golpes++; j.salio = true; j.fase = 'rueda'; j.bot.plan = null; j.bot.pide = false;
    golpear(j.bola, Math.cos(ang), -Math.sin(ang), Math.max(.03, Math.min(1, fuerza)), { fantasma: j.tiro.fantasma, iman: j.tiro.iman, chicle: j.tiro.chicle }, j.tiro.turbo);
    this.avisar({ a: 'golpe', j, fuerza });
  }

  /** Avanza la partida un paso fijo de física */
  paso() {
    const dt = F.DT;
    this.en.t += dt;
    if (this.estado !== 'juego') return;
    for (const b of this.bloques) if (b.vuelve > 0) b.vuelve -= dt;
    if (this.pausa > 0) { this.pausa -= dt; if (this.pausa <= 0 && this.cfg.turnos) this.pasarTurno(); }
    for (const j of this.jug) {
      if (j.fase === 'listo') continue;
      if (!this.propio(j)) { j.reloj -= dt; if (this.anfitrion && j.reloj < -8) this.limite(j, true); continue; }
      if (j.fase === 'rueda') this.rodar(j);
      else if (j.fase === 'cae') { j.tCae -= dt; if (j.tCae <= 0) this.volver(j); }
      else if (this.puede(j)) {
        j.reloj -= dt; if (j.reloj <= 0) { this.limite(j, true); continue; }
        if (j.tipo === 'bot') this.pensar(j, dt);
      }
      if (j.fase !== 'apunta' && !this.cfg.turnos) j.reloj = Math.max(0, j.reloj - dt);
    }
    if (this.jug.every(j => j.fase === 'listo')) this.terminar();
  }
  private terminar() {
    if (this.estado !== 'juego') return;
    this.estado = 'finHoyo'; this.turno = null; for (const j of this.jug) j.tarjeta.push(j.golpes); this.pares.push(this.m.par); this.avisar({ a: 'finHoyo' });
  }

  private rodar(j: Jugador) {
    const r = paso(this.m, j.bola, this.en, e => this.avisar({ a: 'fisica', j, e })), p = j.bola.p;
    this.bloques.forEach((b, i) => {
      if (b.vuelve > 0 || Math.hypot(b.p.x - p.x, b.p.z - p.z) > .62 || Math.abs(p.y - b.p.y - .5) > .85) return;
      b.vuelve = T_BLOQUE; let id: IdPoder | null = null;
      if (j.poderes.length < MAX_PODERES) { const l = this.jug.length > 1 ? IDS : IDS.filter(k => PODERES[k].propio); id = l[Math.random() * l.length | 0]; j.poderes.push(id); }
      this.avisar({ a: 'bloque', j, i, poder: id });
    });
    if (r === 'rueda') return;
    if (r === 'hoyo') { j.fase = 'listo'; j.embocada = true; this.avisar({ a: 'embocada', j }); this.trasTiro(1.3); }
    else if (r === 'caida') { j.fase = 'cae'; j.tCae = 1; j.golpes = Math.min(MAX_GOLPES, j.golpes + 1); this.avisar({ a: 'caida', j, p: { ...p } }); }
    else {
      acomodar(this.m, j.bola); j.fase = 'apunta'; j.bot.pausa = .7 + Math.random() * 2;
      const antes = distNav(this.m.nav, j.previa.p.x, j.previa.p.z), ahora = distNav(this.m.nav, p.x, p.z);
      this.avisar({ a: 'quieta', j, bueno: ahora < 3.2 && antes > 6 || antes - ahora > 12 });
      if (j.golpes >= MAX_GOLPES) this.limite(j, false); this.trasTiro(.7);
    }
  }
  private trasTiro(s: number) { if (this.cfg.turnos && this.jug.some(j => j.fase !== 'listo')) this.pausa = s; }
  private volver(j: Jugador) {
    j.bola = nuevaBola({ x: j.previa.p.x, y: j.previa.p.y - M.RB, z: j.previa.p.z }); j.bola.portal = j.previa.portal; j.fase = 'apunta'; j.bot.pausa = .8; this.avisar({ a: 'vuelve', j });
    if (j.golpes >= MAX_GOLPES) this.limite(j, false); this.trasTiro(.5);
  }
  private limite(j: Jugador, tiempo: boolean) { j.golpes = MAX_GOLPES; j.fase = 'listo'; j.salio = false; this.avisar({ a: 'limite', j, tiempo }); this.trasTiro(1.2); }

  /* ---- poderes ---- */
  motivoNo(j: Jugador, id: IdPoder): string {
    if (!this.puede(j)) return this.cfg.turnos ? 'Se usa en tu turno, antes de tirar.' : 'Se usa con la pelota quieta.';
    if (id === 'manotazo') return this.jug.some(q => q !== j && q.poderes.length) ? '' : 'Ningún rival tiene poderes ahora.';
    if (id === 'moco') return this.en.moco ? 'Las paredes ya tienen moco.' : '';
    if (id === 'rebotin') return '';
    if (PODERES[id].propio) return j.prox[id as 'turbo'] ? 'Ya está activo.' : '';
    return this.rivales(j).length ? '' : 'No quedan rivales jugando este hoyo.';
  }
  usar(j: Jugador, k: number, op: { p?: V3; otro?: Jugador } = {}): boolean {
    const id = j.poderes[k]; if (!id || this.motivoNo(j, id)) return false;
    if (id === 'rebotin' && (!op.p || this.motivoNoBumper(op.p.x, op.p.z))) return false;
    if (id === 'manotazo' && !op.otro?.poderes.length) return false;
    j.poderes.splice(k, 1); let robado: IdPoder | undefined;
    if (id === 'manotazo') { robado = op.otro!.poderes.splice(Math.random() * op.otro!.poderes.length | 0, 1)[0]; j.poderes.push(robado); }
    this.aplicar(j, id, op.p); this.avisar({ a: 'poder', j, id, otro: op.otro, robado, p: op.p }); return true;
  }
  /** Efecto sobre el estado compartido (también para poderes que llegan por la red) */
  aplicar(j: Jugador, id: IdPoder, p?: V3) {
    if (id === 'rebotin' && p) { this.en.extra.push({ x: p.x, y: alturaPiso(this.m.piso, p.x, p.z), z: p.z }); this.duenos.push(j.i); for (const q of this.jug) if (q.fase === 'apunta') { q.bot.plan = null; q.bot.pide = false; } }
    else if (id === 'moco') this.en.moco = true;
    else if (id === 'fantasma' || id === 'turbo' || id === 'iman') j.prox[id] = true;
    else if (id !== 'manotazo' && id !== 'rebotin') for (const q of this.rivales(j)) { q.prox[id] = true; q.bot.plan = null; q.bot.pide = false; }
  }
  motivoNoBumper(x: number, z: number): string {
    const m = this.m, R = M.R_BUMPER, y = alturaPiso(m.piso, x, z), l = (p: { x: number; z: number }, d: number) => Math.hypot(p.x - x, p.z - z) < R + d;
    if (Number.isNaN(y)) return 'Tiene que ir sobre la cancha';
    if (m.hoyos.some(h => l(h, .9))) return 'Muy cerca del hoyo';
    if (l(m.salida, .8)) return 'Muy cerca de la salida';
    if (this.jug.some(j => j.fase !== 'listo' && l(j.bola.p, .4))) return 'Muy cerca de una pelota';
    if (m.portales.some(p => l(p, 1)) || m.trampolines.some(p => l(p, .8)) || m.aspas.some(a => l(a, a.largo + .2))) return 'Taparía un mecanismo';
    if ([...m.bumpers, ...this.en.extra].some(b => l(b, .55)) || m.bloques.some(b => l(b, .3))) return 'Muy pegado a otro objeto';
    if (m.cajas.some(c => { const dx = x - c.x, dz = z - c.z; return Math.hypot(Math.max(0, Math.abs(dx * Math.cos(c.ang) - dz * Math.sin(c.ang)) - c.w / 2), Math.max(0, Math.abs(dx * Math.sin(c.ang) + dz * Math.cos(c.ang)) - c.d / 2)) < R; })
      || m.paredes.some(w => w.ix.some((_, i) => { const k = (i + 1) % w.ix.length; return (k || w.cerrada) && distSeg(x, z, w.ix[i], w.iz[i], w.ix[k], w.iz[k]) < R; }))) return 'Se superpone con una pared';
    const n = navegar(m, [...this.en.extra, { x, z }]);
    if (!(distNav(n, m.salida.x, m.salida.z) < Infinity) || this.jug.some(j => j.fase === 'apunta' && !(distNav(n, j.bola.p.x, j.bola.p.z) < Infinity))) return 'Cerraría el paso al hoyo';
    return '';
  }

  /* ---- bots ---- */
  private pensar(j: Jugador, dt: number) {
    const b = j.bot; b.pausa -= dt; if (b.pausa > 0) return;
    if (!b.pide) {
      if (j.poderes.length && Math.random() < .5 && this.poderBot(j)) { b.pausa = .9; return; }
      b.pide = true; b.t = this.en.t + 1; const gen = this.gen, g = j.golpes;
      this.pedirPlan({ cancha: this.cfg.canchas[this.iC].i, hoyo: this.iH, espejo: this.cfg.canchas[this.iC].espejo, bola: copiaBola(j.bola), mods: this.mods(j), entorno: { t: b.t, extra: this.en.extra.map(e => ({ ...e })), moco: this.en.moco }, error: { ang: ERROR.ang * j.mano, fuerza: ERROR.fuerza * j.mano }, turbo: j.prox.turbo })
        .then(p => { if (gen === this.gen && j.golpes === g && b.pide) b.plan = p; });
      return;
    }
    if (!b.plan) return;
    const c = this.m.ciclo; if (this.en.t > b.t + dt) { if (!c) b.t = this.en.t; else while (b.t < this.en.t) b.t += c; }   // espera que las aspas vuelvan a esa posición
    if (this.en.t < b.t - dt / 2) return;
    const p = b.plan, k = j.mano * (j.prox.trompo ? 4 : 1) * (j.prox.ciegas ? 2.4 : 1), ang = p.ang + normal() * ERROR.ang * k + (j.prox.triple ? [-.35, 0, .35][Math.random() * 3 | 0] : 0);
    this.disparar(j, ang, p.fuerza * (1 + Math.max(-.3, Math.min(.3, normal() * ERROR.fuerza * j.mano * (j.prox.ciegas ? 2.4 : 1)))));
  }
  private poderBot(j: Jugador): boolean {
    const d = distNav(this.m.nav, j.bola.p.x, j.bola.p.z);
    for (const k of j.poderes.map((_, i) => i).sort(() => Math.random() - .5)) {
      const id = j.poderes[k]; if (this.motivoNo(j, id) || id === 'iman' && d > 14 || id === 'turbo' && d < 22 || id === 'fantasma' && !this.m.cajas.length && !this.m.aspas.length && !this.m.bumpers.length) continue;
      if (id === 'manotazo') { const l = this.jug.filter(q => q !== j && q.poderes.length); return this.usar(j, k, { otro: l[Math.random() * l.length | 0] }); }
      if (id === 'rebotin') { for (let n = 0; n < 12; n++) { const c = this.m.caja, x = c.x0 + Math.random() * (c.x1 - c.x0), z = c.z0 + Math.random() * (c.z1 - c.z0); if (!this.motivoNoBumper(x, z)) return this.usar(j, k, { p: { x, y: 0, z } }); } continue; }
      return this.usar(j, k);
    }
    return false;
  }

  /* ---- red ---- */
  empacar(a: Aviso & { j: Jugador }): AvisoRed { const o = (a as { otro?: Jugador }).otro; return { ...a, j: a.j.i, ...(o ? { otro: o.i } : {}), s: { g: a.j.golpes, p: { ...a.j.bola.p }, po: [...a.j.poderes], ti: { ...a.j.tiro } } } as unknown as AvisoRed; }
  /** Aplica lo que hizo un jugador que se simula en otra computadora */
  recibir(r: AvisoRed) {
    const j = this.jug[r.j]; if (!j || this.estado === 'finHoyo' || (this.propio(j) && r.a !== 'limite') || j.fase === 'listo') return;
    if (!this.propio(j)) { j.golpes = r.s.g; j.poderes = r.s.po; j.bola.p = { ...r.s.p }; }
    const otro = r.otro === undefined ? undefined : this.jug[r.otro];
    switch (r.a) {
      case 'golpe': j.fase = 'rueda'; j.salio = true; j.tiro = r.s.ti; j.prox = sinEfectos(); break;
      case 'quieta': case 'vuelve': j.fase = 'apunta'; j.bola.v = { x: 0, y: 0, z: 0 }; break;
      case 'embocada': j.fase = 'listo'; j.embocada = true; break;
      case 'caida': j.fase = 'cae'; break;
      case 'limite': j.golpes = MAX_GOLPES; j.fase = 'listo'; j.salio = false; break;
      case 'bloque': { const b = this.bloques[r.i as number]; if (b) b.vuelve = T_BLOQUE; break; }
      case 'poder': { if (r.robado && otro) { const k = otro.poderes.indexOf(r.robado as IdPoder); if (k >= 0) otro.poderes.splice(k, 1); } this.aplicar(j, r.id as IdPoder, r.p as V3 | undefined); break; }
    }
    this.avisar({ ...r, j, otro } as unknown as Aviso);
  }
  /** Alguien se desconectó */
  retirar(j: Jugador) { if (j.fase !== 'listo') this.limite(j, true); }
  foto(): Foto { return { iC: this.iC, iH: this.iH, nHoyo: this.nHoyo, pares: this.pares, moco: this.en.moco, extra: this.en.extra, j: this.jug.map(j => ({ g: j.golpes, p: j.bola.p, po: j.poderes, f: j.fase, e: j.embocada, s: j.salio, t: j.tarjeta, r: j.reloj })) }; }
  /** Pone la partida en el punto de una foto (quien entra a mirar) */
  desdeFoto(f: Foto) {
    this.nHoyo = f.nHoyo; this.pares = [...f.pares]; this.iniciarHoyo(f.iC, f.iH); this.en.moco = f.moco; for (const p of f.extra) { this.en.extra.push(p); this.duenos.push(-1); }
    f.j.forEach((q, i) => Object.assign(this.jug[i], { golpes: q.g, poderes: q.po, fase: q.f, embocada: q.e, salio: q.s, tarjeta: [...q.t], reloj: q.r, bola: { ...this.jug[i].bola, p: { ...q.p } } }));
  }

  /** Igual total, mismo puesto; el siguiente se saltea (1.º, 1.º, 3.º) */
  posiciones() {
    const l = this.jug.map(j => ({ j, total: j.tarjeta.reduce((a, b) => a + b, 0), puesto: 1 })).sort((a, b) => a.total - b.total || a.j.i - b.j.i);
    for (const x of l) x.puesto = 1 + l.filter(y => y.total < x.total).length; return l;
  }
}
