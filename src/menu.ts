import { iniciarAudio, nota, sonar } from './audio';
import type { Escena } from './escena/escena';
import type { IdFenomeno } from './escena/sorpresas/tipos';
import type { Partida } from './partida/partida';
import { aplicarPoder } from './partida/poderes';
import type { V3 } from './tipos';
import { $, anuncio, cerrarModal, el, hayModal, modal, ventana } from './ui';

/* ------------------------------------------------------------------
   Lo que hace que el menú sea distinto cada vez: elige el clima y la
   cámara, reparte los fenómenos sin repetir, cambia las frases y
   reconoce los secretos.
   ------------------------------------------------------------------ */

/** Los secretos: nombre y pista. El orden es el de la lista que ve quien juega */
export const SECRETOS = {
  piano: ['Afinación perfecta', 'El nombre se toca como un piano: letra por letra, de izquierda a derecha.'],
  golazo: ['¡Golazo!', 'Hay una letra que, si la molestás mucho, se va.'],
  hoyo19: ['Hoyo 19', 'Los golfistas siempre terminan en el mismo hoyo. Tocá la bandera hasta llegar.'],
  siesta: ['La siesta', 'Las letras también se cansan si nadie las toca por un rato.'],
  globos: ['Diez pinchazos', 'Los globos no están solo para decorar.'],
  ovni: ['Encuentro cercano', 'No estamos solos. Y les gustan las banderas.'],
  piloto: ['Rulo de práctica', 'El piloto de la avioneta acepta pedidos.'],
  serpentina: ['Cosquillas', 'La Serpentina tiene cosquillas. Insistile.'],
  carpinchos: ['Lluvia de carpinchos', 'El público también quiere jugar. Hay que animarlo bastante.'],
  luna: ['Luna de hoyuelos', 'A veces sale una luna muy golpeable.'],
  ochobits: ['Ocho bits', 'Arriba, arriba, abajo, abajo… ¿te suena? Con el dedo también vale.'],
  trasnoche: ['Trasnoche', 'Vení a visitar el menú cuando todos duermen.']
} as const;
export type IdSecreto = keyof typeof SECRETOS;
const TODOS = Object.keys(SECRETOS) as IdSecreto[];
const FRASES = [
  'Minigolf entre torres gigantes, con 24 poderes para arruinarles el tiro a tus amigos.',
  '42 hoyos. 24 poderes. Cero piedad.',
  'Si la pelota se cayó, fue el viento. Siempre es el viento.',
  'El que emboca en uno grita el nombre del juego. Son las reglas.',
  'Ningún carpincho fue molestado durante este hoyo.',
  'Técnicamente, un agujero negro también es un hoyo.',
  'Apuntá con calma. Los demás ya te tiraron un tornado.',
  '"Par 3", dijeron. "Va a ser fácil", dijeron.',
  'En este menú hay secretos. Nosotros no dijimos nada.',
  'La gravedad funciona perfecto. Lo comprobamos muchas veces.',
  'Hoy la pelota está de tu lado. El bumper, no.',
  'Si te roban un poder, sonreí: ya les va a tocar.',
  'Golpe suave, corazón fuerte.'
];
type Suceso =
  | Exclude<IdFenomeno, 'carpinchos' | 'luciernagas'>
  | 'noche'
  | 'tarde'
  | 'tornado'
  | 'viento'
  | 'gigantes'
  | 'chiquitas'
  | 'moco'
  | 'gas';
const SUCESOS: Suceso[] = [
  'globos',
  'pelotas',
  'ovni',
  'avioneta',
  'ballena',
  'fuegos',
  'luna',
  'fugaces',
  'nieve',
  'lluvia',
  'ola',
  'serpentina',
  'confeti',
  'noche',
  'tarde',
  'tornado',
  'viento',
  'gigantes',
  'chiquitas',
  'moco',
  'gas'
];
/** Los que ocupan todo el cielo no se enciman */
const CIELO = new Set<Suceso>(['nieve', 'lluvia', 'noche', 'tarde', 'luna', 'fuegos', 'fugaces']);
/** Los que lucen con el cielo oscuro */
const NOCHE = new Set<Suceso>(['fuegos', 'fugaces', 'luna']);
/** Poderes del juego que se sueltan en la partida de fondo */
const PODER = new Set<Suceso>(['tornado', 'viento', 'gigantes', 'chiquitas', 'moco', 'gas']);
interface Toma {
  tipo: 'orbita' | 'baja' | 'alta' | 'lejos' | 'sigue';
  vel: number;
  pitch: number;
  dist: number;
  t: number;
  j: number;
}
export interface PrefMenu {
  secretos: string[];
  bolsa: string[];
  visitas: number;
}
interface Mandos {
  esc: Escena;
  partida(): Partida;
  pref: PrefMenu;
  guardar(): void;
  centro(): V3;
  /** se está viendo la portada, sin ventanas encima */ portada(): boolean;
}
const KONAMI = 'uuddlrlr';
const uno = <T>(l: readonly T[]) => l[(Math.random() * l.length) | 0];
const entre = (a: number, b: number) => a + Math.random() * (b - a);
export class Menu {
  private toma: Toma = { tipo: 'orbita', vel: 0.06, pitch: 0.6, dist: 1.32, t: 20, j: 0 };
  private f: V3 = { x: 0, y: 0, z: 0 };
  private inercia = 0;
  private prox = 3;
  private clima = 0;
  private quieta = 0;
  /** el primero de cada visita, y el que sigue a un poder, se tienen que notar de lejos */ private primero = true;
  private poder = false;
  private frase = 0;
  private tFrase = 9;
  private orden: number[] = [];
  private teclas = '';
  private letras = '';
  private golpes: number[] = [];
  private efes: number[] = [];
  private bandera = 1;
  private globos = 0;
  private cosquillas: number[] = [];
  private aplausos = 0;
  private retro = 0;
  /** quien pidió menos movimiento ve el menú tranquilo: sin fenómenos sorpresa */
  private calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private m: Mandos) {
    m.pref.secretos = m.pref.secretos.filter(s => s in SECRETOS);
    m.pref.bolsa = m.pref.bolsa.filter(s => (SUCESOS as string[]).includes(s));
    m.esc.sorpresas.alTocar = que => {
      sonar(que === 'globo' ? 'rebote' : que === 'luna' ? 'trampolin' : 'poder');
      if (que === 'globo') {
        if (++this.globos === 10) {
          this.hallar('globos');
        }
      } else if (que === 'ovni') {
        this.hallar('ovni');
      } else if (que === 'avioneta') {
        this.hallar('piloto');
      } else if (que === 'luna') {
        this.hallar('luna');
      }
    };

    const titulo = document.title;
    document.addEventListener('visibilitychange', () => {
      document.title = document.hidden ? '¡Volvé, te toca! · Golfazo' : titulo;
    });
  }

  /* ---------------- escenario ---------------- */
  /** Se cargó otra cancha en la demo: todo se sortea de nuevo */
  nueva() {
    const h = new Date().getHours();
    const r = Math.random();
    const e = this.m.esc;
    this.f = this.m.centro();
    this.encuadre(true);
    e.cam.yaw = Math.random() * 6.283;
    this.prox = this.calmo ? 1e9 : entre(1.6, 3.2);
    this.primero = true;
    this.clima = 0;
    if (this.calmo) {
      return;
    }

    const noche = h >= 20 || h < 6 ? 0.4 : 0.16;
    if (r < noche) {
      this.oscurecer(true, entre(24, 40));
    } else if (r < noche + 0.16) {
      e.cielo.clima('tarde', true);
      this.clima = entre(24, 40);
    }
  }

  /** La cámara se acerca a la acción un rato */
  private acercar(j: number) {
    this.toma = {
      ...this.toma,
      tipo: 'sigue',
      vel: this.toma.vel < 0 ? -0.1 : 0.1,
      pitch: 0.56,
      dist: 0.5,
      t: 9,
      j
    };
  }

  private oscurecer(ya: boolean, dura: number) {
    this.m.esc.cielo.clima('noche', ya);
    this.clima = dura;
    this.m.esc.sorpresas.lanzar(Math.random() < 0.6 ? 'luciernagas' : 'fugaces');
  }

  /** El hoyo de la demo cambió dentro de la misma cancha: el mundo se corrió */
  deNoche(dura: number) {
    const e = this.m.esc;
    if (e.cielo.siempreNoche) {
      return;
    }

    if (e.cielo.climaActual === 'dia' || e.cielo.climaActual === 'tarde') {
      e.cielo.clima('noche');
    }

    this.clima = Math.max(this.clima, dura);
  }

  mudar(d: V3) {
    this.f.x += d.x;
    this.f.y += d.y;
    this.f.z += d.z;
  }

  private base() {
    return this.m.esc.campo.radio * (innerWidth < innerHeight ? 1.45 : 1);
  }

  private encuadre(ya = false) {
    const T = this.calmo ? 'orbita' : uno(['orbita', 'orbita', 'baja', 'alta', 'lejos', 'sigue'] as const);
    const s = Math.random() < 0.5 ? -1 : 1;
    const v = this.calmo ? 0.35 : 1;
    const k = {
      orbita: [0.06, 0.6, 1.32],
      baja: [0.05, 0.33, 1.12],
      alta: [0.09, 1.02, 1.45],
      lejos: [0.035, 0.48, 1.75],
      sigue: [0.1, 0.52, 0.52]
    }[T];
    this.toma = {
      tipo: T,
      vel: k[0] * s * v,
      pitch: k[1],
      dist: k[2],
      t: T === 'sigue' ? entre(8, 12) : entre(13, 20),
      j: (Math.random() * this.m.partida().jug.length) | 0
    };
    const c = this.m.esc.cam;
    if (ya) {
      c.pitch = k[1];
      c.dist = this.base() * k[2] * 1.5;
    }
  }

  /** Mueve la cámara de la demo y devuelve a dónde mirar */
  camara(dt: number, bola: (i: number) => V3 | null): V3 {
    const c = this.m.esc.cam;
    const q = this.toma;
    if ((q.t -= dt) <= 0) {
      this.encuadre();
    }

    const k = Math.min(1, dt * 0.9);
    c.yaw += dt * (q.vel + this.inercia);
    this.inercia *= Math.exp(-dt * 1.6);
    c.pitch += (q.pitch - c.pitch) * k;
    c.dist += (this.base() * q.dist - c.dist) * k;
    const b = q.tipo === 'sigue' ? bola(q.j) : null;
    const g = b ?? this.m.centro();
    const w = Math.min(1, dt * 1.7);
    if (q.tipo === 'sigue' && !b) {
      q.j = (Math.random() * this.m.partida().jug.length) | 0;
    }

    this.f.x += (g.x - this.f.x) * w;
    this.f.y += (g.y - this.f.y) * w;
    this.f.z += (g.z - this.f.z) * w;
    return this.f;
  }

  arrastrar(dx: number, dy: number, dt: number) {
    const c = this.m.esc.cam;
    c.yaw -= dx * 0.005;
    c.pitch = Math.max(0.15, Math.min(1.3, c.pitch + dy * 0.004));
    this.toma.pitch = c.pitch;
    this.inercia = Math.max(-2.5, Math.min(2.5, ((-dx * 0.005) / Math.max(0.008, dt)) * 0.5));
    this.despertar();
  }

  /* ---------------- sucesos al azar ---------------- */
  /** Los del cielo no se enciman; los que lucen de noche aprovechan si ya es de noche */
  private puede(s: Suceso) {
    const e = this.m.esc;
    if (e.cielo.horaFija && CIELO.has(s)) {
      return false;
    }

    if (!CIELO.has(s)) {
      return !e.sorpresas.activa(s as IdFenomeno);
    }

    return (
      !e.sorpresas.activas.some(a => CIELO.has(a.id as Suceso)) &&
      (this.clima <= 0 || (NOCHE.has(s) && e.cielo.climaActual === 'noche'))
    );
  }

  /** Una bolsa mezclada: no se repite ninguno hasta que salieron todos, aunque se cierre el juego. Si el de arriba no va con el clima, espera su turno */
  private siguiente(vistoso: boolean): Suceso | null {
    const P = this.m.pref;
    for (let q = 0; q < 2; q++) {
      for (let i = P.bolsa.length - 1; i >= 0; i--) {
        const s = P.bolsa[i] as Suceso;
        if (this.puede(s) && !(vistoso && (PODER.has(s) || s === 'ola'))) {
          P.bolsa.splice(i, 1);
          this.m.guardar();
          return s;
        }
      }

      if (P.bolsa.length > 8) {
        return null;
      }

      const d = new Date();
      const f = (d.getMonth() + 1) * 100 + d.getDate();
      const nueva: string[] = [...SUCESOS];
      if (f >= 1224 || f <= 101) {
        nueva.push('fuegos');
      }

      P.bolsa = [...nueva.sort(() => Math.random() - 0.5), ...P.bolsa];
    }

    return null;
  }

  suceder(s: Suceso) {
    const { esc: e } = this.m;
    const p = this.m.partida();
    const j = uno(p.jug);
    const viva = p.jug.find(q => q.fase !== 'listo') ?? j;
    const b = viva.bola.p;
    if (PODER.has(s)) {
      this.acercar(viva.i);
    }

    switch (s) {
      case 'noche':
        this.oscurecer(false, entre(20, 32));
        break;
      case 'fuegos':
      case 'fugaces':
        this.deNoche(13);
        e.sorpresas.lanzar(s);
        break;
      case 'tarde':
        e.cielo.clima('tarde');
        this.clima = entre(18, 28);
        break;
      case 'tornado':
        for (let i = 0; i < 2; i++) {
          aplicarPoder(p, j, 'tornado', { p: { x: b.x + entre(-5, 5), y: b.y, z: b.z + entre(-5, 5) } });
        }

        break;
      case 'viento':
        aplicarPoder(p, j, 'wind', { dir: Math.random() * 6.283 });
        break;
      case 'gigantes':
        for (const q of p.jug) {
          q.prox.super = true;
        }

        aplicarPoder(p, j, 'super');
        break;
      case 'chiquitas':
        aplicarPoder(p, j, 'fun');
        break;
      case 'moco':
        aplicarPoder(p, j, 'walls');
        break;
      case 'gas':
        aplicarPoder(p, j, 'gas');
        break;
      case 'nieve':
        aplicarPoder(p, j, 'ice');
        e.sorpresas.lanzar(s);
        break;
      case 'luna':
        if (e.cielo.climaActual === 'dia' && Math.random() < 0.6) {
          e.cielo.clima('noche');
          this.clima = 20;
        }

        e.sorpresas.lanzar(s);
        break;
      default:
        e.sorpresas.lanzar(s);
    }
  }

  /** Un cuadro del menú */
  paso(dt: number) {
    const { esc: e } = this.m;
    const L = e.logo;
    if (this.clima > 0 && (this.clima -= dt) <= 0) {
      e.cielo.clima('dia');
    }

    if (this.retro > 0 && (this.retro -= dt) <= 0) {
      e.imagen.ponerRetro(false);
    }

    if ((this.prox -= dt) <= 0) {
      const s = e.sorpresas.activas.length < 2 ? this.siguiente(this.primero || this.poder) : null;
      this.prox = s ? entre(5, 9) : 2;
      if (s) {
        this.primero = false;
        this.poder = PODER.has(s);
        this.suceder(s);
      }
    }

    if (!this.m.portada() || !L) {
      return;
    }

    L.quieto = this.calmo;
    L.oro = this.m.pref.secretos.length === TODOS.length;
    if ((this.quieta += dt) > 40 && !L.dormido && !L.golazo) {
      L.dormido = true;
    }

    if ((this.tFrase -= dt) <= 0) {
      this.otraFrase();
    }
  }

  private otraFrase() {
    this.tFrase = 9;
    const n = document.querySelector<HTMLElement>('.frase span');
    if (!n) {
      return;
    }

    n.classList.add('sale');
    setTimeout(() => {
      this.frase = (this.frase + 1) % this.orden.length;
      n.textContent = FRASES[this.orden[this.frase]];
      n.classList.remove('sale');
    }, 260);
  }

  /* ---------------- portada ---------------- */
  /** Completa la portada recién creada */
  abrir(n: HTMLElement) {
    const P = this.m.pref;
    P.visitas++;
    this.m.guardar();
    this.orden = FRASES.map((_, i) => i).sort(() => Math.random() - 0.5);
    if (P.visitas <= 2) {
      this.orden = [0, ...this.orden.filter(i => i)];
    }

    this.frase = 0;
    this.tFrase = 9;
    this.quieta = 0;
    this.bandera = 1;
    this.m.esc.logo?.numero('1');
    n.querySelector('.frase span')!.textContent = FRASES[this.orden[0]];
    const h = n.querySelector<HTMLElement>('.logo')!;
    const W = () => [innerWidth, innerHeight] as const;
    h.addEventListener('pointerdown', ev => {
      iniciarAudio();
      const i = this.m.esc.logo?.cual(ev.clientX, ev.clientY, ...W()) ?? -1;
      this.despertar();
      if (i >= 0) {
        this.letra(i);
      }
    });
    n.addEventListener('pointermove', ev => {
      const i = this.m.esc.logo?.apuntar(ev.clientX, ev.clientY, ...W()) ?? -1;
      h.style.cursor = i < 0 ? 'default' : 'pointer';
    });
    this.chapa();
    const hs = new Date().getHours();
    if (hs < 5) {
      setTimeout(() => {
        if (this.m.portada()) {
          this.hallar('trasnoche');
        }
      }, 6000);
    }
  }

  /** El cursor anda por el resto de la pantalla */
  mirar(x: number, y: number) {
    this.m.esc.logo?.apuntar(x, y, innerWidth, innerHeight);
  }

  private chapa() {
    const b = document.querySelector<HTMLElement>('.portada [data-v=secretos]');
    const n = this.m.pref.secretos.length;
    if (b) {
      b.hidden = !n;
      b.textContent = `Secretos ${n}/${TODOS.length}`;
    }
  }

  despertar() {
    this.quieta = 0;
    const L = this.m.esc.logo;
    if (!L?.dormido) {
      return;
    }

    L.dormido = false;
    L.ola(1.2);
    this.hallar('siesta');
  }

  private letra(i: number, conTeclado = false) {
    const L = this.m.esc.logo!;
    const t = performance.now();
    if (i === 7) {
      this.bandera = this.bandera >= 19 ? 1 : this.bandera + 1;
      L.numero(String(this.bandera));
      nota(this.bandera % 7);
      if (this.bandera === 19) {
        this.deNoche(12);
        this.m.esc.sorpresas.lanzar('fuegos');
        L.confeti(120);
        this.hallar('hoyo19');
      }

      return;
    }

    L.golpear(i, 1.3);
    nota(i);
    if (i === 6 && !conTeclado) {
      L.jugar();
    }

    this.golpes = [...this.golpes, i].slice(-7);
    if (this.golpes.join('') === '0123456') {
      this.golpes = [];
      this.festejar();
      this.hallar('piano');
    }

    if (i === 3 && !conTeclado) {
      this.efes = [...this.efes, t].filter(q => t - q < 4500);
      if (this.efes.length >= 4) {
        this.efes = [];
        this.golazo();
      }
    }
  }

  private festejar() {
    const e = this.m.esc;
    e.logo?.fiesta();
    this.deNoche(12);
    e.sorpresas.lanzar('fuegos');
    e.publico.ola();
    sonar('uno');
  }

  private golazo() {
    const e = this.m.esc;
    if (
      e.logo?.sinF(() => {
        sonar('uno');
        e.publico.ola();
        e.sorpresas.lanzar('confeti');
        this.hallar('golazo');
      })
    ) {
      sonar('caida');
    }
  }

  /** Toque en la escena, fuera de los botones */
  tocar(x: number, y: number, dedo: number) {
    this.despertar();
    const e = this.m.esc;
    const o = e.campo.raiz.position;
    const t = performance.now();
    const cerca = (p: V3, r: number) => {
      const s = e.aPantalla({ x: p.x + o.x, y: p.y + o.y, z: p.z + o.z });
      const b = e.aPantalla({ x: p.x + o.x, y: p.y + o.y + r, z: p.z + o.z });
      return s.z < 1 && Math.hypot(s.x - x, s.y - y) < Math.max(dedo, Math.abs(b.y - s.y));
    };

    if (e.sorpresas.tocar(x, y, dedo)) {
      return;
    }

    if (e.serpentina.puntos.some(p => cerca(p, 1.8))) {
      sonar('empuje');
      e.serpentina.apurar(3);
      this.cosquillas = [...this.cosquillas, t].filter(q => t - q < 12000);
      if (this.cosquillas.length >= 3) {
        this.cosquillas = [];
        e.sorpresas.lanzar('serpentina');
        this.hallar('serpentina');
      }

      return;
    }

    const q = e.publico.lugares.find(p => cerca(p, 2.6));
    if (q) {
      sonar('turno', 0.7);
      e.publico.reaccionar('festejo', 2.4, 1, q);
      if (++this.aplausos >= 6) {
        this.aplausos = 0;
        e.sorpresas.lanzar('carpinchos');
        this.hallar('carpinchos');
      }

      return;
    }

    const p = e.alPiso(x, y, 0);
    const h = e.altura(p.x, p.z);
    if (h === h) {
      e.chispas.emitir(16, {
        p: { x: p.x, y: h + 0.1, z: p.z },
        colores: ['#ffffff', '#ffd21f', '#3fe0f5'],
        velocidad: 2.2,
        sube: 4,
        vida: 0.7,
        tamano: 0.14,
        luz: 1.5
      });
      e.estela.salpicar({ x: p.x, y: h, z: p.z }, 1.3, e.pintable, '#ffffff', 0.6);
      sonar('pique', 0.8);
    }
  }

  /** Teclado: el nombre se puede escribir, y hay un código de la vieja escuela */
  tecla(k: string): void {
    this.despertar();
    const d = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' }[k];
    if (d) {
      this.codigo(d);
      return;
    }

    if (k.length !== 1 || !this.m.esc.logo?.visible) {
      return;
    }

    const c = k.toLowerCase();
    this.letras = (this.letras + c).slice(-7);
    if (this.letras.endsWith('golazo')) {
      this.letras = '';
      this.golazo();
      return;
    }

    const i = c === 'o' ? (this.letras.at(-2) === 'g' ? 1 : 6) : 'g_lfaz'.indexOf(c);
    if (i >= 0 && c !== '_') {
      this.letra(i, true);
    }
  }

  /** Flecha del teclado o deslizada del dedo */
  codigo(d: string) {
    this.teclas = (this.teclas + d).slice(-8);
    if (this.teclas !== KONAMI) {
      return;
    }

    this.teclas = '';
    this.retro = 30;
    this.m.esc.imagen.ponerRetro(true);
    this.m.esc.logo?.fiesta();
    sonar('fin');
    this.hallar('ochobits');
  }

  /* ---------------- secretos ---------------- */
  hallar(id: IdSecreto) {
    const P = this.m.pref;
    if (P.secretos.includes(id)) {
      return;
    }

    P.secretos.push(id);
    this.m.guardar();
    const n = P.secretos.length;
    sonar('bloque');
    anuncio(
      SECRETOS[id][0],
      n === TODOS.length
        ? '¡Los encontraste todos! El nombre ahora es de oro'
        : `Secreto ${n} de ${TODOS.length}`,
      '#ffc83d'
    );
    this.chapa();
    if (n === TODOS.length) {
      this.festejar();
    }
  }

  lista() {
    const P = this.m.pref;
    const { n, cuerpo } = ventana('Secretos', 620, cerrarModal);
    cuerpo.append(
      el(
        `<p class="lema">Encontraste ${P.secretos.length} de ${TODOS.length}. ${P.secretos.length === TODOS.length ? 'El nombre de la portada es de oro.' : 'Para los que faltan, va una pista.'}</p>`
      ),
      el(
        `<ol class="secretos">${TODOS.map(s => {
          const si = P.secretos.includes(s);
          return `<li class="${si ? 'si' : ''}"><b>${si ? SECRETOS[s][0] : '???'}</b><span>${SECRETOS[s][1]}</span></li>`;
        }).join('')}</ol>`
      )
    );
    modal(n);
  }

  get abierta() {
    return !!$('#pantalla').querySelector('.portada') && !hayModal();
  }
}
