import { planear, type Plan } from './bots/planear';
import { CANCHAS } from './canchas/indice';
import { F } from './configuracion/fisica';
import { colorDe, IDS, MAX_PODERES, PODERES, type IdPoder } from './configuracion/poderes';
import { ABANICO, RANGO_TELE, T_COPA, T_TRABA } from './configuracion/reglas';
import { cuadroDelEditor } from './editor/camara';
import type { Editor } from './editor/editor';
import { opcionesPrueba, pruebaSana, ventanaMano, type Prueba } from './editor/hojas/prueba';
import { cajasDelHoyo } from './editor/hoyos';
import type { Casa } from './editor/tipos';
import type { VistaBola } from './escena/bolas/bolas';
import { puntas, PUNTAS, type Apunte } from './escena/efectos/mira/fuerza';
import { Escena } from './escena/escena';
import type { Calidad } from './escena/imagen/imagen';
import { DEPORTES } from './escena/pelotas/deportes';
import { pielDe, sorteo } from './escena/pelotas/sorteo';
import type { IdFenomeno } from './escena/sorpresas/tipos';
import { COLOR_PORTAL, COLORES, temaMenu, VIVO } from './escena/temas';
import { vuelo } from './fisica/simular';
import { armar, colorLibre } from './interfaz/armado/armar';
import { nickLibre } from './interfaz/armado/nicks';
import { selector } from './interfaz/armado/selector';
import type { Armado } from './interfaz/armado/tipos';
import { anuncio, aviso, insignia } from './interfaz/avisos';
import { comoSeJuega, manualPoderes } from './interfaz/ayuda';
import { sonarBotones } from './interfaz/botones';
import { cara } from './interfaz/cara';
import { $, el, txt } from './interfaz/dom';
import { Hud } from './interfaz/hud/hud';
import type { Rotulo } from './interfaz/hud/rotulos';
import { ICONO } from './interfaz/iconos';
import { gala, rotulosPodio } from './interfaz/podio';
import { tablaFinal, tablaPuntos, tiraPremios } from './interfaz/tablas';
import { botonCancha } from './interfaz/tarjetaCancha';
import { ponerTema } from './interfaz/tema';
import { cerrarModal, hayModal, hayPantalla, modal, pantalla, ventana } from './interfaz/ventanas';
import { Alrededor } from './juego/alrededor';
import { leer } from './mapas/archivo';
import { avisos } from './mapas/avisos';
import { canchaDe, claveDe, semillaDe, temaDe } from './mapas/cancha';
import { hayMapas, misMapas } from './mapas/guardado';
import { VERSION, type Mapa } from './mapas/tipos';
import { Menu } from './menu/menu';
import { compilar } from './mundo/compilar';
import { espejar } from './mundo/espejar';
import { copaCerca, suelo } from './mundo/suelo';
import type { Mundo } from './mundo/tipos';
import { empacarAviso, fotoDeLaPartida, recibirAviso, retirarJugador, seguirDesdeFoto } from './partida/enRed';
import { apuntarLugar, distanciaAlHoyo } from './partida/lugares';
import { balanceo, tresMiras } from './partida/mira';
import { Partida } from './partida/partida';
import { canjeables, motivoNoUsar, usarPoder } from './partida/poderes';
import { nombreGolpe, posicionesFinales } from './partida/resultados';
import type { Aviso, AvisoRed, CanchaElegida, Config, Efecto, Ficha, Foto, Jugador, PedidoPlan } from './partida/tipos';
import { hoyosTorneo } from './partida/torneo';
import { Sala, type Mensaje, type Persona } from './red/sala';
import { ajustarAudio, iniciarAudio, nivelSalida } from './sonido/mesa';
import { temaMusical, tocarMusica } from './sonido/musica/musica';
import { sonar, sonidosDeBahia } from './sonido/sonar';
import type { V3 } from './tipos';
import './estilos.css';
import './aero.css';
import '@fontsource/bungee/latin-400.css';
import '@fontsource/rubik/latin-500.css';
import '@fontsource/rubik/latin-700.css';
import '@fontsource/rubik/latin-900.css';
import '@fontsource/hind/latin-500.css';
import '@fontsource/hind/latin-600.css';
import '@fontsource/hind/latin-700.css';

/* ---------- preferencias ---------- */
const params = new URLSearchParams(location.search);
const pref = {
  nombre: '',
  color: 0,
  vInt: 0.8,
  vMun: 0.8,
  vMus: 0.4,
  calidad: 'auto' as Calidad,
  visto: false,
  secretos: [] as string[],
  bolsa: [] as string[],
  visitas: 0,
  prueba: { bots: 0 } as Prueba
};
try {
  const g = JSON.parse(localStorage.getItem('golfazo') || localStorage.getItem('golpe-maestro-3d') || '{}');
  for (const k of Object.keys(pref) as (keyof typeof pref)[]) {
    if (typeof g[k] === typeof pref[k] && Array.isArray(g[k]) === Array.isArray(pref[k])) {
      (pref as Record<string, unknown>)[k] = g[k];
    }
  }
} catch {
  /* sin almacenamiento */
}
const guardar = () => {
  try {
    localStorage.setItem('golfazo', JSON.stringify(pref));
  } catch {
    /* sin almacenamiento */
  }
};
const lienzo = $<HTMLCanvasElement>('#lienzo');
let esc: Escena;
try {
  esc = new Escena(lienzo);
} catch (e) {
  const { n, cuerpo } = ventana('No se pudo iniciar el 3D', 520);
  cuerpo.append(
    el(
      '<p>Este navegador no tiene WebGL disponible. Probá con una versión actual de Chrome, Firefox, Edge o Safari, con la aceleración por hardware activada.</p>'
    )
  );
  pantalla(n, true);
  throw e;
}
esc.imagen.ponerCalidad((params.get('calidad') as Calidad) || pref.calidad);
ajustarAudio(pref);
/* ---------- bots: piensan en un Worker para no frenar la imagen ---------- */
let trabajador: Worker | null = null;
let nPlan = 0;
let enviada = '';
const espera = new Map<number, (p: Plan) => void>();
try {
  trabajador = new Worker(new URL('./bots/bot.worker.ts', import.meta.url), { type: 'module' });
  trabajador.onmessage = e => {
    espera.get(e.data.n)?.(e.data.plan);
    espera.delete(e.data.n);
  };

  trabajador.onerror = () => {
    trabajador = null;
  };
} catch {
  trabajador = null;
}
const pedirPlan = (q: PedidoPlan) =>
  new Promise<Plan>(ok => {
    if (trabajador) {
      const n = ++nPlan;
      espera.set(n, ok);
      const clave = claveDe(q.cancha);
      const { m, ...c } = q.cancha;
      trabajador.postMessage({
        ...q,
        cancha: m && clave !== enviada ? { ...c, m: { ...m, foto: undefined } } : c,
        clave,
        n
      });
      enviada = clave;
      return;
    }

    setTimeout(() => ok(planear(mundos(q.cancha)[q.hoyo], q.bola, q.mods, q.entorno, q.error, q.visto)));
  });
/** Los hoyos compilados de una cancha: se ven todos juntos en la escena */
let ultCancha = '';
let ultMundos: Mundo[] = [];
const mundos = (c: CanchaElegida) => {
  const k = `${claveDe(c)}/${c.espejo}`;
  if (k !== ultCancha) {
    ultMundos = canchaDe(c).hoyos.map(d => compilar(c.espejo ? espejar(d) : d, !!c.m));
    ultCancha = k;
  }

  return ultMundos;
};
/* ---------- estado ---------- */
let p: Partida;
let demo = true;
let acum = 0;
let girado = false;
let seguido: Jugador | null = null;
let fijo: { p: V3; t: number } | null = null;
let gt = 0;
let ultTic = 0;
let red: Sala | null = null;
let tPos = 0;
let luego: (() => void) | null = null;
let tLuego = 0;
let anterior: Config | null = null;
let conRivales = true;
let apurar = false;
const previos = new Map<number, V3>();
const vistas = new Map<number, V3>();
const remoto = new Map<number, { p: V3; v: V3; t: number }>();
/** alcance: píxeles de arrastre para la fuerza máxima. giro: ángulo acumulado respecto de la cámara */
let apunte: {
  id: number;
  x0: number;
  y0: number;
  ang: number;
  f: number;
  yaw: number;
  sen: number;
  giro: number;
  alcance: number;
} | null = null;
let tecla: { ang: number; f: number; sube: number; carga: boolean; t: number } | null = null;
/** Poder que se está ubicando o apuntando a un rival. Nada se gasta hasta confirmar */
let coloca: {
  id: IdPoder;
  j: Jugador;
  p: V3 | null;
  mal: string;
  dir: number;
  xy: [number, number] | null;
  fijo?: boolean;
  lejos?: boolean;
  cam: { modo: 1 | 2; pitch: number; dist: number };
  panel?: HTMLElement;
  pintar?: () => void;
  mira?: number;
} | null = null;
/** Swap Places: las dos pelotas cruzan por el aire hasta su lugar nuevo. Es solo dibujo: en las reglas ya cambiaron */
const viajes = new Map<number, { de: V3; t: number }>();
const dibujada = new Map<number, V3>();
const color = (j: Jugador) => COLORES[j.color][1];
/** El jugador que se controla ahora en este equipo */
const yo = (): Jugador | null => {
  if (demo) {
    return null;
  }

  if (p.cfg.turnos) {
    if (p.turno?.tipo === 'humano') {
      return p.turno;
    }

    return null;
  }

  return p.jug.find(j => j.tipo === 'humano') ?? null;
};
const espectador = () => !demo && !p.jug.some(j => j.tipo === 'humano');
const programar = (s: number, f: () => void) => {
  luego = f;
  tLuego = s;
};
sonarBotones();
const hud = new Hud({
  camara: () => esc.cam.cambiar(),
  centrar,
  ojo: () => hud.alternarLimpia(),
  tabla: verTabla,
  ajustes: () => ajustes(),
  usar: tocarPoder,
  cancelar: () => terminarColocar(),
  apurar: () => {
    apurar = true;
  },
  jugadores: si => {
    conRivales = si;
  },
  seguir: () => {
    const l = p.jug.filter(j => j.fase !== 'listo');
    if (l.length) {
      seguido = l[(l.indexOf(seguido!) + 1) % l.length];
    }
  },
  elegirRival: i => elegirRival(p.jug[i])
});
function centrar() {
  const j = yo();
  esc.cam.cambiar(1);
  if (j) {
    esc.cam.encarar(j.bola.p);
  }
}
const alr = new Alrededor(esc);
esc.sorpresas.tapado = () =>
  [...document.querySelectorAll('#hud .barra, #hud .cu, #hud .ficha, #hud .ran, #hud .pista')]
    .map(q => q.getBoundingClientRect())
    .filter(q => q.width);
const menu = new Menu({
  esc,
  partida: () => p,
  pref,
  guardar,
  centro: centroCancha,
  portada: () => menu.abierta
});
/* ---------- partida ---------- */
function comenzar(cfg: Config, foto?: Foto, desde = 0) {
  demo = !!cfg.demo;
  luego = null;
  apunte = tecla = null;
  terminarColocar();
  p = new Partida(cfg, alAviso, pedirPlan);
  p.anfitrion = !!red?.anfitrion;
  if (!demo) {
    anterior = cfg;
    pantalla(null);
    cerrarModal();
    hud.ver(true);
  }

  alr.terminar();
  if (!demo) {
    esc.serio();
  }

  esc.imagen.enPartida(!demo);
  if (foto) {
    seguirDesdeFoto(p, foto);
  } else {
    p.iniciarHoyo(0, demo ? hoyoDemo : desde);
  }

  vuelta(!!cfg.prueba);
  nombrados.clear();
  estreno = `${p.iC}/${p.iH}`;
}
/** El nombre va sobre la pelota una sola vez: unos segundos, la primera vez que se la ve en el primer hoyo de la partida */
const T_NOMBRE = 4;
const nombrados = new Map<number, number>();
let estreno = '';
function nombre(b: Jugador, dt: number) {
  const t = nombrados.get(b.i) ?? 0;
  if (t >= T_NOMBRE || `${p.iC}/${p.iH}` !== estreno || esc.cam.enIntro) {
    return 0;
  }

  nombrados.set(b.i, t + dt);
  return Math.min(1, t * 5 + 0.01, (T_NOMBRE - t) * 2.5);
}
const mezclar = <T>(l: T[]) => {
  const q = [...l];
  for (let i = q.length - 1; i > 0; i--) {
    const k = (Math.random() * (i + 1)) | 0;
    [q[i], q[k]] = [q[k], q[i]];
  }

  return q;
};
/** Una cancha para jugar. Cada tanto viene con las pelotas de otros deportes; nunca dos mapas seguidos */
const elegida = (i: number, espejo = false, m?: Mapa, hoyo?: number): CanchaElegida => {
  const pel = params.has('prueba')
    ? params.has('pelotas')
      ? +params.get('pelotas')! || 1
      : undefined
    : sorteo();
  return {
    i,
    espejo,
    hora: params.has('prueba') ? +(params.get('hora') ?? 0) : (Math.random() * 5) | 0,
    ...(m ? { m } : {}),
    ...(hoyo === undefined ? {} : { hoyo }),
    ...(pel === undefined ? {} : { pel })
  };
};
/** Pelota que usa cada jugador en este hoyo; undefined = la de siempre */
const piel = (i: number) => {
  const s = p.cfg.canchas[p.iC].pel;
  return demo || typeof s !== 'number' ? undefined : pielDe(s, p.iH, i);
};
/** Casual: la cancha elegida. Torneo: tantos hoyos como se pidan, cada uno de una cancha distinta */
function sortear(modo: 'casual' | 'torneo', cancha: number, cuantas: number, m?: Mapa): CanchaElegida[] {
  return modo === 'casual'
    ? [elegida(m ? 0 : cancha, false, m)]
    : hoyosTorneo(cuantas).map(q => elegida(q.i, false, undefined, q.hoyo));
}
/** Qué mapa va de fondo en el menú: pasan todos, los clásicos, los especiales y los propios. No se repite ninguno hasta que salieron todos */
function fondo(): { i: number; m?: Mapa; hoyos: number[] } {
  const K = 'golfazo-fondo';
  const todas = CANCHAS.map((c, i) => ({
    k: String(i),
    i,
    m: undefined as Mapa | undefined,
    hoyos: c.hoyos.map((_, h) => h)
  }));
  if (params.has('prueba') && params.has('cancha')) {
    return todas[+params.get('cancha')!] ?? todas[0];
  }

  for (const m of misMapas()) {
    const hoyos = m.hoyos.flatMap((h, k) => {
      try {
        return avisos(h).some(a => a.mal) ? [] : [k];
      } catch {
        return [];
      }
    });
    if (hoyos.length) {
      todas.push({ k: m.id, i: 0, m, hoyos });
    }
  } // un mapa propio a medio hacer no se puede jugar: ese no sale

  let ya: string[] = [];
  try {
    ya = JSON.parse(localStorage.getItem(K) ?? '[]');
    if (!Array.isArray(ya)) {
      ya = [];
    }
  } catch {
    /* sin permiso */
  }

  let l = todas.filter(q => !ya.includes(q.k));
  if (!l.length) {
    l = todas.filter(q => q.k !== ya[ya.length - 1] || todas.length < 2);
    ya = [];
  }

  const q = mezclar(l)[0];
  try {
    localStorage.setItem(K, JSON.stringify([...ya, q.k]));
  } catch {
    /* sin permiso */
  }

  return q;
}
/** La partida de fondo del menú: mapa, hoyo, pelotas y poderes al azar */
function menuDemo() {
  const c = fondo();
  const col = mezclar(COLORES.map((_, i) => i)).slice(0, (3 + Math.random() * 4) | 0);
  hoyoDemo = mezclar(c.hoyos)[0];
  comenzar({
    demo: true,
    modo: 'casual',
    canchas: [{ i: c.i, espejo: Math.random() < 0.3, ...(c.m ? { m: c.m } : {}) }],
    turnos: false,
    jugadores: col.map(k => ({ nombre: '', color: k, tipo: 'bot' as const }))
  });
  for (const j of p.jug) {
    j.poderes = mezclar(IDS).slice(0, 2);
  }
}
let hoyoDemo = 0;
let prox = Infinity;
let focoActual: V3 = { x: 0, y: 0, z: 0 };
const vol = (q: V3, j?: Jugador) => {
  if (demo) {
    return 0;
  }

  if (j && j === yo()) {
    return 1;
  }

  const f = focoActual;
  return Math.max(0.12, 1 - Math.hypot(q.x - f.x, q.z - f.z) / 22) * 0.8;
};
/** Centro de la cancha entera, en coordenadas del hoyo actual */
function centroCancha(): V3 {
  const c = esc.campo;
  const o = c.origenDe(c.actual);
  return { x: c.centro.x - o.x, y: -o.y - 1, z: c.centro.z - o.z };
}
const EN_RED = ['bumper', 'puesto', 'trampolin', 'portal', 'paso', 'impulso', 'tornado', 'pegote'];
function alAviso(a: Aviso) {
  if (
    red &&
    !demo &&
    'j' in a &&
    p &&
    (p.propio(a.j) || (red.anfitrion && a.a === 'limite')) &&
    (a.a !== 'fisica' || EN_RED.includes(a.e.tipo))
  ) {
    red.enviar({ k: 'av', r: empacarAviso(a) });
  }

  const m = p?.m;
  const mio = 'j' in a && a.j.tipo === 'humano';
  const H = p ? p.iT + 1 : 1;
  const vivo = 'j' in a ? VIVO[a.j.color] : '#ffffff';
  const E = esc.chispas;
  const piso = (q: V3) => {
    const h = esc.altura(q.x, q.z);
    return h === h ? h : q.y;
  };

  switch (a.a) {
    case 'hoyo': {
      const c = p.cfg.canchas[p.iC];
      const tor = p.cfg.modo === 'torneo';
      const ca = demo ? { ...p.cancha, tema: temaMenu(p.cancha.id, temaDe(p.cancha)) } : p.cancha;
      ponerTema(ca.tema ?? temaDe(ca), !demo);
      const corre = esc.cargar({
        mundos: mundos(c),
        hoyo: p.iH,
        cancha: ca,
        clave: `${claveDe(c)}/${c.espejo}/${demo}/${tor ? H : ''}`,
        semilla: semillaDe(c),
        numero: tor ? H : undefined
      });
      prox = ca.clima?.sucesos.length ? 4 + Math.random() * 8 : Infinity;
      if (!demo) {
        alr.empezarHoyo(c.hora ?? 0, tor ? 0 : p.iH, ca.clima);
      }

      esc.cam.correr(demo && innerWidth > 820 ? 0.2 : 0);
      temaMusical(ca.clima?.musica ?? c.i);
      sonidosDeBahia(!demo && !!(ca.tema ?? temaDe(ca)).aero);
      previos.clear();
      vistas.clear();
      remoto.clear();
      viajes.clear();
      dibujada.clear();
      hud.soltar();
      fijo = null;
      seguido = null;
      girado = false;
      apurar = false;
      gt = 0;
      terminarColocar();
      acum = 0;
      if (demo) {
        p.empezar();
        if (corre) {
          esc.cam.mudar(m, corre);
          menu.mudar(corre);
        } else {
          esc.cam.nuevoHoyo(m, centroCancha(), false);
          menu.nueva();
        }
      } else {
        esc.cam.nuevoHoyo(m, m.salida, true, corre);
        anuncio(
          p.datos.nombre,
          `Hoyo ${H} de ${p.hoyos.length} · ${tor ? ca.nombre + ' · ' : ''}Par ${m.par}`
        );
        const con = p.jug.filter(j => j.tipo === 'humano' && piel(j.i) !== undefined);
        if (con.length) {
          aviso(
            p.jug.filter(j => j.tipo === 'humano').length === 1
              ? `En este hoyo te tocó una pelota de ${DEPORTES[piel(con[0].i)!].nombre}`
              : `En este hoyo, ${con.map(j => `${j.nombre} juega con una de ${DEPORTES[piel(j.i)!].nombre}`).join(' y ')}`
          );
        }
      }

      break;
    }
    case 'juego':
      if (!demo && !p.cfg.turnos) {
        sonar('turno', 0.7);
      }

      break;
    case 'turno':
      hud.soltar();
      girado = false;
      esc.cam.modo = 1;
      esc.cam.encarar(a.j.bola.p);
      fijo = null;
      if (!demo) {
        anuncio(`Turno de ${a.j.nombre}`, '', color(a.j));
        sonar('turno');
      }

      break;
    case 'golpe': {
      const b = a.j.bola;
      const q = { ...b.p, y: b.p.y - b.r * 0.7 };
      sonar('golpe', a.fuerza * vol(b.p, a.j) + (mio ? 0.1 : 0));
      E.emitir((6 + a.fuerza * 12) | 0, {
        p: q,
        colores: ['#ffffff', vivo],
        velocidad: 1.4 + a.fuerza * 1.6,
        sube: 1.8,
        vida: 0.45,
        tamano: 0.09,
        luz: 1.4
      });
      esc.estela.salpicar(q, 0.5 + a.fuerza * 0.5, esc.pintable, vivo, 0.8);
      if (a.j.tiro.chip) {
        sonar('trampolin', 0.5 * vol(b.p, a.j));
      }

      if (mio) {
        pref.visto = true;
        guardar();
        girado = false;
      }

      break;
    }
    case 'fisica': {
      const e = a.e;
      if (e.tipo === 'portal') {
        const x = m.portales[e.de];
        const y = m.portales[e.a];
        esc.campo.golpearPortal(e.de);
        esc.campo.golpearPortal(e.a);
        for (const q of [x, y]) {
          E.emitir(20, {
            p: { x: q.x, y: q.y + 0.5, z: q.z },
            colores: ['#ffffff', COLOR_PORTAL[q.color % 4]],
            velocidad: 2.6,
            sube: 3,
            vida: 0.55,
            gravedad: 0,
            tamano: 0.1,
            luz: 2.2
          });
        }

        sonar('portal', vol(y, a.j));
        previos.delete(a.j.i);
        vistas.delete(a.j.i);
        esc.estela.olvidar(a.j.i);
        break;
      }

      if (e.tipo === 'paso') {
        const col = ['#ffffff', COLOR_PORTAL[m.pasos[e.de].color % COLOR_PORTAL.length]];
        for (const [i, q] of [
          [e.de, e.p],
          [e.a, e.q]
        ] as const) {
          esc.campo.golpearBorde(i);
          E.emitir(14, {
            p: q,
            colores: col,
            velocidad: 2.2,
            sube: 2.4,
            vida: 0.5,
            gravedad: 0,
            tamano: 0.09,
            luz: 2
          });
        }

        sonar('portal', 0.75 * vol(e.q, a.j));
        previos.delete(a.j.i);
        vistas.delete(a.j.i);
        esc.estela.olvidar(a.j.i);
        break;
      }

      const k = vol(e.p, a.j);
      switch (e.tipo) {
        case 'rebote':
          sonar('rebote', Math.min(1, e.fuerza / 9) * k);
          if (e.fuerza > 1.5) {
            E.emitir((3 + Math.min(9, e.fuerza)) | 0, {
              p: e.p,
              colores: ['#ffffff', vivo],
              velocidad: 1.4 + e.fuerza * 0.16,
              sube: 1.6,
              vida: 0.35,
              tamano: 0.08,
              luz: 1.8
            });
            esc.estela.salpicar({ ...e.p, y: piso(e.p) }, 0.4 + e.fuerza * 0.04, esc.pintable, vivo, 0.7);
          }

          break;
        case 'bumper':
        case 'puesto':
          if (e.tipo === 'bumper') {
            esc.campo.golpearBumper(e.i);
          } else {
            esc.poderes.golpear(e.id);
          }

          sonar('bumper', k);
          if (mio) {
            esc.cam.golpe(0.5);
          }

          E.emitir(14, {
            p: e.p,
            colores: [...esc.tema.mec, '#ffffff', vivo],
            velocidad: 4,
            sube: 2.6,
            vida: 0.45,
            tamano: 0.11,
            luz: 2
          });
          esc.estela.salpicar({ ...e.p, y: piso(e.p) }, 1.1, esc.pintable, vivo, 0.6);
          break;
        case 'trampolin':
          esc.campo.golpearSaltador(e.i);
          sonar('trampolin', k);
          E.emitir(22, {
            p: e.p,
            colores: ['#ffffff', ...esc.tema.mec],
            velocidad: 3,
            sube: 5,
            vida: 0.6,
            tamano: 0.12,
            luz: 1.6
          });
          esc.estela.salpicar(e.p, 1.4, esc.pintable, '#ffffff', 0.6);
          if (mio) {
            esc.animar('emocion', 1.6, 0.5, e.p);
          }

          break;
        case 'impulso':
          sonar('impulso', k);
          E.emitir(18, {
            p: { ...e.p, y: e.p.y + 0.1 },
            colores: ['#ffe04a', '#ffffff', vivo],
            velocidad: 2.6,
            sube: 2.4,
            vida: 0.45,
            tamano: 0.09,
            luz: 2.6
          });
          break;
        case 'tornado':
          sonar('tornado', k);
          E.emitir(16, {
            p: e.p,
            colores: ['#ffffff', '#9fd8ff'],
            velocidad: 4,
            sube: 5,
            vida: 0.7,
            tamano: 0.12,
            luz: 1.5
          });
          break;
        case 'aspa':
          sonar('aspa', Math.min(1, e.fuerza / 8) * k);
          if (mio) {
            esc.cam.golpe(0.35);
          }

          E.emitir(7, {
            p: e.p,
            colores: ['#ffffff', ...esc.tema.mec],
            velocidad: 2.6,
            sube: 2,
            vida: 0.35,
            tamano: 0.09,
            luz: 1.5
          });
          break;
        case 'pique':
          sonar('pique', Math.min(1, e.fuerza / 9) * k);
          if (e.fuerza > 2.5) {
            E.emitir(9, {
              p: e.p,
              colores: ['#ffffff', esc.tema.piso],
              velocidad: 2.4,
              sube: 1.5,
              vida: 0.4,
              tamano: 0.09
            });
            esc.estela.salpicar(e.p, 0.8, esc.pintable, vivo, 0.6);
          }

          break;
        case 'pegote':
          sonar('pegote', k);
          E.emitir(11, {
            p: e.p,
            colores: e.pared ? ['#6fe01a', '#c6ff5c'] : ['#ffb21a', '#ffe08a'],
            velocidad: 1.6,
            sube: 2.2,
            vida: 0.55,
            tamano: 0.13
          });
          break;
        default:
          sonar('labio', k);
          if (mio) {
            esc.animar('emocion', 1.2, 0.5, e.p);
          }
      }

      break;
    }
    case 'empuje':
      if (a.por === 'rampa') {
        break;
      }

      if (a.por === 'aspa') {
        if (mio && !demo && performance.now() - tAspa > 4000) {
          tAspa = performance.now();
          aviso('¡Te llevaron por delante!');
        }

        break;
      }

      sonar(
        a.por === 'gas' ? 'gas' : a.por === 'tornado' ? 'tornado' : a.por === 'bumper' ? 'bumper' : 'empuje',
        vol(a.j.bola.p, a.j)
      );
      E.emitir(12, {
        p: a.j.bola.p,
        colores:
          a.por === 'gas'
            ? ['#9bdc3a', '#c9f06a', '#5f9e22']
            : a.por === 'tornado'
              ? ['#ffffff', '#9fd8ff']
              : ['#ff5fb0', '#ffd0ea'],
        velocidad: 1.8,
        sube: 1.4,
        vida: 0.8,
        gravedad: 0,
        tamano: 0.17
      });
      if (mio && !demo) {
        esc.cam.golpe(0.4);
        aviso(
          {
            gas: 'El gas te movió la pelota',
            tornado: '¡Te agarró el tornado!',
            viento: 'El viento se lleva tu pelota',
            repele: 'Unlovaball te empujó',
            bumper: 'Un bumper te corrió la pelota'
          }[a.por]
        );
      }

      break;
    case 'rompe':
      sonar('rompe', vol(a.p));
      E.emitir(26, {
        p: { ...a.p, y: a.p.y + 0.4 },
        colores: ['#ffffff', '#ffe23a', esc.tema.mec[0]],
        velocidad: 4,
        sube: 4,
        vida: 0.7,
        tamano: 0.15,
        luz: 1.4
      });
      break;
    case 'quieta':
      if (mio && !girado && !p.cfg.turnos && !a.empujado) {
        esc.cam.encarar(a.j.bola.p);
      }

      if (a.bueno) {
        esc.animar('emocion', 1.8, 1, a.j.bola.p);
      } else if (mio && a.j.golpes > m.par) {
        esc.animar('lamento', 1.7, 0.6, a.j.bola.p);
      }

      break;
    case 'embocada': {
      const g = a.j.golpes;
      const h = copaCerca(m, a.j.bola.p);
      esc.confeti(h, g === 1 ? 150 : g <= m.par ? 70 : 36);
      esc.estela.salpicar(h, 2.2, esc.pintable, vivo, 0.8);
      esc.animar('festejo', g <= m.par ? 4.5 : 2.6, 1, h);
      if (demo) {
        break;
      }

      sonar(g === 1 ? 'uno' : 'hoyo', Math.max(0.35, vol(h, a.j)));
      hud.anotar({
        hoyo: H,
        texto: `{a} embocó en ${g}${a.suma ? `, con +${a.suma} por la copa` : ''}`,
        a: a.j
      });
      if (mio) {
        anuncio(
          nombreGolpe(g, m.par),
          `${p.cfg.turnos ? a.j.nombre + ' · ' : ''}${g === 1 ? 'Hoyo en uno' : g + ' golpes'}${a.suma ? ` (+${a.suma} por la copa)` : ''}, par ${m.par}`,
          g <= m.par ? '#ffc83d' : '#fff'
        );
        fijo = { p: h, t: 1.9 };
        esc.cam.golpe(0.4);
      }

      break;
    }
    case 'caida':
      sonar('caida', vol(a.p, a.j));
      esc.animar('lamento', 2, mio ? 1 : 0.4, a.p);
      if (mio && !demo) {
        aviso(
          a.sola ? 'Caíste al vacío: volvés a donde estabas' : 'Te tiraron al vacío: volvés a donde estabas'
        );
      }

      break;
    case 'trabada':
      esc.animar('emocion', 1.6, 0.7, a.j.bola.p);
      if (demo) {
        break;
      }

      sonar('traba', Math.max(0.3, vol(a.j.bola.p, a.j)));
      if (mio) {
        aviso('Así de grande no entrás: esperá a que se te vaya Super Size');
      }

      hud.anotar({ hoyo: H, texto: '{a} quedó en la boca del hoyo: no entra', a: a.j });
      break;
    case 'suelta':
      E.emitir(26, {
        p: a.j.bola.p,
        colores: ['#ffffff', vivo],
        velocidad: 3,
        sube: 2.6,
        vida: 0.5,
        tamano: 0.12,
        luz: 2
      });
      if (!demo) {
        sonar('achica', Math.max(0.3, vol(a.j.bola.p, a.j)));
      }

      break;
    case 'vuelve':
      E.emitir(20, {
        p: a.j.bola.p,
        colores: ['#ffffff', vivo],
        velocidad: 1.8,
        sube: 2.8,
        vida: 0.55,
        tamano: 0.1,
        luz: 2
      });
      previos.delete(a.j.i);
      vistas.delete(a.j.i);
      esc.estela.olvidar(a.j.i);
      break;
    case 'limite':
      if (demo) {
        break;
      }

      if (mio) {
        anuncio(
          'Se acabó el tiempo',
          p.cfg.turnos ? `${a.j.nombre} anota ${a.j.golpes}` : `Anotás ${a.j.golpes}`
        );
        sonar('malo');
      }

      hud.anotar({ hoyo: H, texto: `{a} se quedó sin tiempo (${a.j.golpes})`, a: a.j });
      esc.animar('lamento', 2);
      break;
    case 'bloque': {
      const b = m.bloques[a.i];
      if (!b) {
        break;
      }

      E.emitir(24, {
        p: { x: b.x, y: b.y + 0.55, z: b.z },
        colores: ['#ffffff', '#ffe27a', a.poder ? colorDe(a.poder) : '#b9bfd0'],
        velocidad: 3,
        sube: 3.6,
        vida: 0.65,
        tamano: 0.15,
        luz: 1.4
      });
      if (demo) {
        break;
      }

      sonar('bloque', vol(b, a.j));
      if (mio) {
        aviso(a.poder ? `Conseguiste ${PODERES[a.poder].nombre}` : 'Ya tenés 3 poderes: este se perdió');
      }

      break;
    }
    case 'poder': {
      const P = PODERES[a.id];
      const v = yo();
      const b = a.j.bola.p;
      const c = colorDe(a.id);
      E.emitir(26, {
        p: { ...(a.p ?? b), y: (a.p ? piso(a.p) : b.y) + 0.2 },
        colores: [c, '#ffffff'],
        velocidad: 2.8,
        sube: 3.6,
        vida: 0.7,
        tamano: 0.12,
        gravedad: 5,
        luz: 2
      });
      esc.estela.salpicar({ ...b, y: piso(b) }, 1.4, esc.pintable, c, 0.7);
      if (a.id === 'teleport' || a.id === 'rewind') {
        if (a.de) {
          E.emitir(22, {
            p: a.de,
            colores: ['#ffffff', vivo],
            velocidad: 2,
            sube: 3,
            vida: 0.6,
            tamano: 0.1,
            gravedad: 0,
            luz: 2
          });
        }

        previos.delete(a.j.i);
        vistas.delete(a.j.i);
        esc.estela.olvidar(a.j.i);
        if (mio) {
          esc.cam.encarar(b);
          girado = false;
        }
      }

      if (a.id === 'swap' && a.otro) {
        for (const q of [a.j, a.otro]) {
          const de = dibujada.get(q.i) ?? q.bola.p;
          viajes.set(q.i, { de: { ...de }, t: 0 });
          previos.delete(q.i);
          vistas.delete(q.i);
          remoto.delete(q.i);
          esc.estela.olvidar(q.i);
          E.emitir(24, {
            p: de,
            colores: [VIVO[q.color], '#ffffff', c],
            velocidad: 2.6,
            sube: 4,
            vida: 0.7,
            tamano: 0.13,
            luz: 2.2
          });
          if (!demo && q.tipo === 'humano' && (q === v || q === a.j)) {
            apunte = tecla = null;
            girado = false;
            esc.cam.encarar(q.bola.p);
          }
        }

        esc.animar('emocion', 1.8, 0.8, a.j.bola.p);
      }

      if (demo) {
        break;
      }

      const s = {
        swap: 'cambio',
        ice: 'hielo',
        walls: 'pegote',
        tornado: 'tornado',
        wind: 'viento',
        gas: 'gas',
        teleport: 'portal',
        steal: 'quita'
      }[a.id as string];
      sonar('poder', mio ? 1 : 0.6);
      if (s) {
        sonar(s as 'hielo', 0.9);
      }

      const contra = !mio && !!v && v.fase !== 'listo' && (P.clase === 'grupal' || a.otro === v);
      if (contra) {
        if (a.id !== 'swap') {
          sonar('malo', 0.8);
        }

        esc.cam.golpe(0.5);
      }

      insignia(a.id, a.j, contra);
      if (a.id === 'steal') {
        hud.anotar({ hoyo: H, texto: `{a} le sacó un poder a {b} con {p}`, a: a.j, b: a.otro, poder: a.id });
      } else if (a.id === 'swap') {
        hud.anotar({ hoyo: H, texto: '{a} cambió de lugar con {b} con {p}', a: a.j, b: a.otro, poder: a.id });
        if (mio) {
          aviso(`Cambiaste de lugar con ${a.otro?.nombre}`);
        } else if (a.otro?.tipo === 'humano') {
          aviso(`${a.j.nombre} cambió de lugar con vos`);
        }
      } else {
        hud.anotar({ hoyo: H, texto: '{a} activó {p}', a: a.j, poder: a.id });
      }

      if (a.id === 'steal' && a.robado && (mio || a.otro === v)) {
        aviso(
          mio
            ? `Le sacaste ${PODERES[a.robado].nombre} a ${a.otro?.nombre}`
            : `${a.j.nombre} te sacó ${PODERES[a.robado].nombre}`
        );
      }

      break;
    }
    case 'finHoyo':
      apunte = tecla = null;
      terminarColocar();
      if (demo) {
        programar(2.5, () => {
          if (p.ultimoHoyo || p.cfg.canchas[0].m) {
            menuDemo();
          } else {
            p.siguienteHoyo();
          }
        });
      } else if (p.cfg.prueba) {
        programar(1.7, finPrueba);
      } else if (p.ultimoHoyo) {
        programar(2.6, final);
      } else {
        programar(1.9, resultados);
      }

      break;
  }
}
/* ---------- poderes: sin paneles. Los que piden lugar o rival se resuelven en la cancha ---------- */
/** de: quién lo usa. Por turnos, también pueden los que ya embocaron */
function tocarPoder(k: number, de?: number) {
  const j = de === undefined ? yo() : p.jug[de];
  if (!j || j.tipo !== 'humano') {
    return;
  }

  const id = j.poderes[k];
  if (!id) {
    return;
  }

  if (coloca) {
    const igual = coloca.id === id && coloca.j === j;
    terminarColocar();
    if (igual) {
      return;
    }
  }

  const no = motivoNoUsar(p, j, id);
  if (no) {
    aviso(no);
    sonar('suelta');
    return;
  }

  apunte = tecla = null;
  const pide = PODERES[id].pide;
  if (!pide) {
    usarPoder(p, j, k);
    return;
  }

  const c = esc.cam;
  coloca = {
    id,
    j,
    p: null,
    mal: '',
    dir: c.yaw,
    xy: null,
    cam: { modo: c.modo, pitch: c.pitch, dist: c.dist }
  };
  if (id === 'teleport') {
    c.modo = 1;
    c.pitch = Math.max(c.pitch, 0.95);
    c.dist = Math.max(c.dist, 15);
  } else {
    c.cambiar(2);
  }

  if (pideRival()) {
    listaRivales();
  }
}
function terminarColocar() {
  if (!coloca) {
    return;
  }

  const { cam, panel } = coloca;
  coloca = null;
  panel?.remove();
  esc.previa.ocultar();
  esc.cam.modo = cam.modo;
  esc.cam.pitch = cam.pitch;
  esc.cam.dist = cam.dist;
}
const pideRival = () => !!coloca && PODERES[coloca.id].pide === 'rival';
/** A quién se le puede usar el poder que se está apuntando */
const blancos = (): Jugador[] => {
  if (!coloca || !pideRival()) {
    return [];
  }

  if (coloca.id === 'swap') {
    return canjeables(p, coloca.j);
  }

  return p.jug.filter(q => q !== coloca!.j && q.poderes.length > 0);
};
/** Lista de rivales, al día: si uno deja de valer, desaparece de la lista */
function listaRivales() {
  const { n, cuerpo } = ventana(coloca!.id === 'swap' ? '¿Con quién?' : '¿A quién?', 290);
  const { id, j } = coloca!;
  const m = (q: Jugador) => Math.round(distanciaAlHoyo(p, q));
  n.classList.add('rob');
  cuerpo.classList.add('elige');
  let ant = '';
  const pintar = () => {
    const l = blancos();
    if (id === 'swap') {
      l.sort((a, b) => distanciaAlHoyo(p, a) - distanciaAlHoyo(p, b));
    }

    const cl = l.map(q => `${q.i}:${id === 'swap' ? m(q) : q.poderes.length}`).join() + m(j);
    if (cl === ant) {
      return;
    }

    ant = cl;
    cuerpo.replaceChildren(
      ...(id === 'swap'
        ? [
            el(
              `<p class="nota">A vos te faltan ${m(j)} m para el hoyo.${l.length ? '' : ' Esperá a que alguna pelota quede quieta.'}</p>`
            )
          ]
        : []),
      ...l.map(q => {
        const b = el(
          `<button class="b s">${cara(q.color, q.i)}${txt(q.nombre)}<span class="nota">${id === 'swap' ? `a ${m(q)} m` : `${q.poderes.length} ${q.poderes.length === 1 ? 'poder' : 'poderes'}`}</span></button>`
        );
        b.onclick = () => elegirRival(q);
        b.onpointerenter = b.onfocus = () => {
          if (coloca) {
            coloca.mira = q.i;
          }
        };

        b.onpointerleave = b.onblur = () => {
          if (coloca?.mira === q.i) {
            coloca.mira = undefined;
          }
        };

        return b;
      })
    );
  };

  pintar();
  coloca!.panel = n;
  coloca!.pintar = pintar;
  document.body.append(n);
}
function elegirRival(q?: Jugador) {
  if (!coloca || !pideRival() || !q) {
    return;
  }

  if (!blancos().includes(q)) {
    aviso(
      coloca.id === 'swap' ? `${q.nombre} ya no tiene la pelota quieta` : `${q.nombre} ya no tiene poderes`
    );
    return;
  }

  confirmar({ otro: q });
}
function confirmar(op: { p?: V3; dir?: number; otro?: Jugador }) {
  if (!coloca) {
    return;
  }

  const { id, j } = coloca;
  terminarColocar();
  if (!usarPoder(p, j, j.poderes.indexOf(id), op)) {
    aviso('Ya no se puede usar');
  }
}
/** Lleva la vista previa al punto bajo el cursor. Se llama una vez por cuadro */
function moverPrevia() {
  if (!coloca || pideRival()) {
    return;
  }

  const { id, j } = coloca;
  const b = j.bola.p;
  if (coloca.xy) {
    const [x, y] = coloca.xy;
    const q = esc.alPiso(x, y, b.y - j.bola.r);
    coloca.xy = null;
    if (id !== 'wind') {
      const l = apuntarLugar(p, j, id, q);
      coloca.p = l.p;
      coloca.mal = l.mal;
    } else if (!coloca.fijo || !coloca.p) {
      const c = p.m.caja;
      coloca.p = {
        x: Math.max(c.x0 - 3, Math.min(c.x1 + 3, q.x)),
        y: q.y,
        z: Math.max(c.z0 - 3, Math.min(c.z1 + 3, q.z))
      };
    } else {
      const d = Math.hypot(q.x - coloca.p.x, q.z - coloca.p.z);
      coloca.lejos = d > 0.9;
      if (d > 0.4) {
        coloca.dir = Math.atan2(-(q.z - coloca.p.z), q.x - coloca.p.x);
      }
    }
  }

  esc.previa.mostrar(id, coloca.p, {
    ok: !coloca.mal,
    dir: coloca.dir,
    radio: j.bola.r,
    ...(id === 'teleport' ? { centro: { x: b.x, y: b.y - j.bola.r, z: b.z }, rango: RANGO_TELE } : {})
  });
}
/* ---------- puntería ---------- */
let escalon = 0;
/** Las miras de este instante. El tirador marca el centro y las puntas se balancean a los costados; los poderes lo complican. dirs: hacia dónde saldría el tiro con cada una */
function punteria(j: Jugador, base: number, f: number): { dirs: number[]; miras: Apunte[] } {
  const e = j.prox;
  const t = esc.reloj;
  const r = e.reversi ? Math.PI : 0;
  const off = e.toomany
    ? e.steady
      ? [-ABANICO, 0, ABANICO]
      : tresMiras(t)
    : [e.steady ? 0 : balanceo(t, f)];
  const miras = off.map(o => ({
    dir: base + o + r + (e.twisted ? gt : 0),
    jala: base + (e.toomany ? o : 0)
  }));
  return { dirs: miras.map(m => m.dir), miras };
}
/** Con One Too Many, la mira verdadera se sortea en cada tiro */
function tirar(base: number, f: number) {
  const j = yo();
  if (!j || !p.puede(j)) {
    return;
  }

  hud.soltar();
  const { dirs } = punteria(j, base, f);
  p.disparar(j, dirs[(Math.random() * dirs.length) | 0], f);
}
/* ---------- entrada ---------- */
const punteros = new Map<number, { x: number; y: number; b: number }>();
let movido = 0;
let pellizco = 0;
const suaviza = (v: number, a: number, b: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Empieza a estirar desde donde sea que esté el cursor. La cámara queda fija mientras tanto */
function empezarApunte(e: PointerEvent) {
  const c = esc.cam;
  const m = Math.min(innerWidth, innerHeight) * (e.pointerType === 'mouse' ? 0.36 : 0.42);
  const abajo = innerHeight - e.clientY - 14;
  c.quieta();
  tecla = null;
  apunte = {
    id: e.pointerId,
    x0: e.clientX,
    y0: e.clientY,
    ang: c.yawActual,
    f: 0,
    yaw: c.yawActual,
    sen: Math.max(0.42, Math.sin(c.pitchActual)),
    giro: 0,
    alcance: e.pointerType === 'mouse' ? m : Math.min(m, Math.max(110, abajo))
  }; // con el dedo, el recorrido entra en la pantalla
}
/** Resortera: el tiro sale para el lado contrario al arrastre, visto desde la cámara. Arranca derecho y gira de a poco, sin saltos */
function estirar(a: NonNullable<typeof apunte>, x: number, y: number) {
  const dx = x - a.x0;
  const dy = y - a.y0;
  const d = Math.hypot(dx, dy);
  a.f = Math.min(1, Math.max(0, (d - 12) / a.alcance));
  if (d > 7) {
    const g = Math.atan2(dx, dy / a.sen);
    a.giro += ((((g - a.giro + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
  } // dy / sen: corrige la perspectiva para que el tirador siga al cursor

  a.ang = a.yaw + a.giro * suaviza(d, 7, 36);
}
/** Dedo o mouse sobre la escena del menú: arrastrar gira, tocar toca */
let toque: {
  id: number;
  x: number;
  y: number;
  ux: number;
  uy: number;
  t: number;
  ut: number;
  lejos: boolean;
} | null = null;
lienzo.addEventListener('pointerdown', e => {
  iniciarAudio();
  if (demo && !esc.podio) {
    lienzo.setPointerCapture(e.pointerId);
    toque = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      ux: e.clientX,
      uy: e.clientY,
      t: e.timeStamp,
      ut: e.timeStamp,
      lejos: false
    };
    return;
  }

  if (esc.podio) {
    esc.podio.saltar();
    return;
  }

  if (esc.cam.enIntro) {
    esc.cam.saltarIntro();
    return;
  }

  if (e.button === 2 && (coloca || apunte || tecla)) {
    terminarColocar();
    apunte = tecla = null;
    return;
  }

  lienzo.setPointerCapture(e.pointerId);
  punteros.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button });
  movido = 0;
  if (apunte) {
    apunte = null;
    return;
  } // un segundo dedo cancela el tiro y pasa a mover la cámara

  const j = yo();
  if (coloca) {
    if (e.button === 0) {
      coloca.xy = [e.clientX, e.clientY];
      moverPrevia();
      if (coloca.p) {
        coloca.fijo = true;
      }
    }

    return;
  }

  if (punteros.size === 1 && e.button === 0 && j && p.puede(j)) {
    empezarApunte(e);
  }
});
lienzo.addEventListener('pointermove', e => {
  if (demo) {
    menu.mirar(e.clientX, e.clientY);
    if (toque?.id === e.pointerId) {
      if (Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 9) {
        toque.lejos = true;
      }

      if (toque.lejos) {
        menu.arrastrar(e.clientX - toque.ux, e.clientY - toque.uy, (e.timeStamp - toque.ut) / 1000);
      }

      toque.ux = e.clientX;
      toque.uy = e.clientY;
      toque.ut = e.timeStamp;
    }

    return;
  }

  const a = punteros.get(e.pointerId);
  if (!a) {
    if (coloca && e.pointerType === 'mouse') {
      coloca.xy = [e.clientX, e.clientY];
    }

    return;
  }

  const dx = e.clientX - a.x;
  const dy = e.clientY - a.y;
  a.x = e.clientX;
  a.y = e.clientY;
  movido += Math.hypot(dx, dy);
  if (apunte?.id === e.pointerId) {
    if (e.pointerType === 'mouse' && e.buttons & 2) {
      apunte = null;
    } else {
      estirar(apunte, e.clientX, e.clientY);
    }

    return;
  } // con el izquierdo apretado, el clic derecho llega como un movimiento

  if (punteros.size === 2) {
    const [q, r] = [...punteros.values()];
    const d = Math.hypot(q.x - r.x, q.y - r.y);
    if (pellizco) {
      esc.cam.acercar(pellizco / d);
    }

    pellizco = d;
    esc.cam.girar(dx / 2, dy / 2);
    girado = true;
    return;
  }

  if (coloca && a.b === 0 && !pideRival() && (e.pointerType !== 'mouse' || coloca.id === 'wind')) {
    coloca.xy = [e.clientX, e.clientY];
    return;
  }

  if (punteros.size === 1 && (!coloca || movido > 10)) {
    esc.cam.girar(dx, dy);
    girado = true;
  }
});
const suelta = (e: PointerEvent, vale: boolean) => {
  const a = punteros.get(e.pointerId);
  if (!a) {
    return;
  }

  punteros.delete(e.pointerId);
  pellizco = 0;
  if (apunte?.id === e.pointerId) {
    const q = apunte;
    apunte = null;
    if (vale && puntas(q.f)) {
      tirar(q.ang, q.f);
    }

    return;
  }

  if (!coloca || !vale || a.b !== 0 || pideRival()) {
    return;
  }

  if (movido >= 12 && e.pointerType === 'mouse' && coloca.id !== 'wind') {
    return;
  }

  coloca.xy = [e.clientX, e.clientY];
  moverPrevia();
  if (coloca.id === 'wind') {
    if (coloca.p && coloca.lejos) {
      confirmar({ p: coloca.p, dir: coloca.dir });
    }

    return;
  } // sin arrastrar, el lugar queda y falta tocar hacia dónde

  if (!coloca.p || coloca.mal) {
    if (coloca.mal) {
      aviso(coloca.mal);
    }

    return;
  }

  confirmar({ p: coloca.p });
};
lienzo.addEventListener('pointerup', e => {
  if (toque?.id === e.pointerId) {
    const q = toque;
    const dx = e.clientX - q.x;
    const dy = e.clientY - q.y;
    toque = null;
    if (!demo) {
      return;
    }

    if (!q.lejos) {
      menu.tocar(e.clientX, e.clientY, e.pointerType === 'mouse' ? 26 : 40);
    } else if (e.timeStamp - q.t < 800 && Math.hypot(dx, dy) > 36) {
      menu.deslizar(dx, dy);
    }

    return;
  }

  suelta(e, true);
});
lienzo.addEventListener('pointercancel', e => {
  toque = null;
  suelta(e, false);
});
addEventListener('contextmenu', e => {
  if ((e.target as HTMLElement).tagName !== 'INPUT') {
    e.preventDefault();
  }
});
lienzo.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    if (!demo) {
      esc.cam.acercar(Math.exp(e.deltaY * 0.0011));
    }
  },
  { passive: false }
);
window.addEventListener('keydown', e => {
  if (ed?.vivo) {
    if (e.key === 'Escape' && hayModal()) {
      e.preventDefault();
      cerrarModal();
    }

    return;
  }

  if (esc.podio && !conTabla && !hayModal() && ['Escape', 'Enter', ' '].includes(e.key)) {
    e.preventDefault();
    if (!e.repeat) {
      esc.podio.saltar();
    }

    return;
  }

  if (e.key === 'Escape') {
    if (hayModal()) {
      cerrarModal();
    } else if (coloca) {
      terminarColocar();
    } else if (hud.soltar(true)) {
      /* se soltó el poder elegido */
    } else if (apunte || tecla) {
      apunte = tecla = null;
    } else if (!demo && !esc.podio) {
      ajustes();
    }

    return;
  }

  if (demo && menu.abierta && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) {
    menu.tecla(e.key);
  }

  if (demo || esc.podio || hayModal() || hayPantalla() || (e.target as HTMLElement).tagName === 'INPUT') {
    return;
  }

  const j = yo();
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey || e.altKey) {
    return;
  }

  if (k === 'c') {
    esc.cam.cambiar();
  } else if (k === 'f') {
    centrar();
  } else if (k === 'q' || k === 'e') {
    esc.cam.girar(k === 'q' ? -16 : 16, 0);
    girado = true;
  } else if (k === 'h') {
    hud.alternarLimpia();
  } else if (k === 't') {
    verTabla();
  } else if (/^[123]$/.test(k)) {
    if (!e.repeat) {
      hud.tocar(+k - 1);
    }
  } else if (j && !coloca && p.puede(j) && ['arrowleft', 'arrowright', ' '].includes(k)) {
    if (k === ' ' && document.activeElement?.tagName === 'BUTTON' && !tecla) {
      return;
    }

    e.preventDefault();
    tecla ??= { ang: esc.cam.yawActual, f: 1 / PUNTAS, sube: 1, carga: false, t: 0 };
    if (k === ' ') {
      if (!tecla.carga) {
        tecla.carga = true;
        tecla.f = 0;
        tecla.sube = 1;
      }
    } else {
      tecla.ang += (k === 'arrowleft' ? 1 : -1) * (e.shiftKey ? 0.012 : 0.045);
    }
  }
});
window.addEventListener('keyup', e => {
  if (e.key === ' ' && tecla?.carga) {
    e.preventDefault();
    const t = tecla;
    tecla = null;
    if (puntas(t.f)) {
      tirar(t.ang, t.f);
    }
  }
});
addEventListener('resize', () => esc.imagen.tamano());
addEventListener('blur', () => {
  apunte = null;
  punteros.clear();
});
/* ---------- pantallas ---------- */
/** El proyecto entero, para el que quiera verlo o bajárselo */ const REPO =
  'https://github.com/talcon-ro/golfazo';
function inicio() {
  if (p?.cfg.prueba) {
    volverAlCreador();
    return;
  }

  red?.salir();
  red = null;
  hud.ver(false);
  if (!demo || !p) {
    menuDemo();
  }

  $('#avisos').replaceChildren();
  $('#anuncio').replaceChildren();
  const op = (v: string, i: string, t: string, sub: string, k: number) =>
    `<button class="b${k ? '' : ' p'}" data-v="${v}" style="--i:${k}">${i}<span>${t}<small>${sub}</small></span></button>`;
  const n = el(`<section class="portada"><h1 class="logo">Golfazo</h1><p class="frase"><span></span></p>
  <div class="menu">${op('bots', ICONO.bots, 'Contra bots', 'Todos tiran a la vez', 0)}${op('turnos', ICONO.turnos, 'Pasar el turno', 'De 2 a 8 en este equipo', 1)}${op('red', ICONO.red, 'En línea', 'Sala con código para compartir', 2)}${op('solo', ICONO.solo, 'Solitario', 'Vos contra el par', 3)}${op('crear', ICONO.lapiz, 'Creador de mapas', 'Armá tus propios hoyos', 4)}</div>
  <div class="pie"><button class="b" data-v="ayuda">Cómo se juega</button><button class="b" data-v="ajustes">Ajustes</button><button class="b oro" data-v="secretos" hidden></button></div><div class="esquina"><a class="repo" href="${REPO}" target="_blank" rel="noopener noreferrer" title="Ver el código y descargar los archivos" aria-label="Código en GitHub">${ICONO.github}<span>Código en GitHub</span></a><small class="version">v${__VERSION__}</small></div></section>`);
  const f: Record<string, () => void> = {
    solo: () => preparar('solo'),
    bots: () => preparar('bots'),
    turnos: () => preparar('turnos'),
    red: enLinea,
    crear: () => creador(),
    ayuda: () => ajustes('ayuda'),
    ajustes: () => ajustes(),
    secretos: () => menu.verSecretos()
  };
  n.querySelectorAll<HTMLElement>('[data-v]').forEach(b => (b.onclick = f[b.dataset.v!]));
  pantalla(n);
  menu.abrir(n);
}
function preparar(t: 'solo' | 'bots' | 'turnos', mapa?: Mapa) {
  const l: Ficha[] = [
    { nombre: pref.nombre || (t === 'turnos' ? 'Jugador 1' : 'Vos'), color: pref.color, tipo: 'humano' }
  ];
  if (t === 'bots') {
    for (let i = 0; i < 3; i++) {
      l.push({ nombre: nickLibre(l), color: colorLibre(l), tipo: 'bot' });
    }
  }

  if (t === 'turnos') {
    l.push({ nombre: 'Jugador 2', color: colorLibre(l), tipo: 'humano' });
  }

  const st: Armado = {
    jugadores: l,
    modo: 'casual',
    cancha: p.cfg.canchas[0].i,
    cuantas: 3,
    ...(mapa ? { mapa } : {})
  };
  armar(
    { solo: 'Solitario', bots: 'Contra bots', turnos: 'Pasar el turno' }[t],
    st,
    { minimo: t === 'solo' ? 1 : 2, soloUno: t === 'solo' },
    () => {
      const h = st.jugadores.find(j => j.tipo === 'humano')!;
      pref.nombre = ['Vos', 'Jugador 1'].includes(h.nombre) ? '' : h.nombre;
      pref.color = h.color;
      guardar();
      comenzar({
        modo: st.modo,
        canchas: sortear(st.modo, st.cancha, st.cuantas, st.mapa),
        jugadores: st.jugadores.map(j => ({ ...j })),
        turnos: st.jugadores.filter(j => j.tipo === 'humano').length > 1
      });
    },
    inicio
  );
}
/* ---- creador de mapas: se baja recién cuando se abre ---- */
let ed: Editor | null = null;
let modEd: Promise<typeof import('./editor/entrada')> | null = null;
const casa: Casa = {
  get esc() {
    return esc;
  },
  salir: () => {
    ed?.borrar();
    ed = null;
    menuDemo();
    inicio();
  },
  probar: (m, k, bot) => probar(m, k, bot),
  opciones: listo => elegirPrueba(false, ed!.k, listo),
  bots: () => pruebaSana(pref.prueba).bots,
  jugar: m => {
    ed?.borrar();
    ed = null;
    menuDemo();
    preparar('bots', m);
  }
};
function creador(nuevo = false) {
  modEd ??= import('./editor/entrada');
  const espera = setTimeout(() => aviso('Cargando el creador…'), 500);
  modEd
    .then(E => {
      clearTimeout(espera);
      const n = E.panelBiblioteca(
        {
          editar: m => {
            cerrarModal();
            pantalla(null);
            hud.ver(false);
            esc.serio();
            ed?.borrar();
            ed = new E.Editor(casa, m);
          },
          jugar: m => {
            cerrarModal();
            preparar('bots', m);
          },
          volver: () => {
            ed?.borrar();
            ed = null;
            inicio();
          }
        },
        nuevo || !hayMapas()
      );
      pantalla(n, true);
    })
    .catch(async e => {
      clearTimeout(espera);
      modEd = null;
      console.warn(e);
      if (await hayOtraVersion()) {
        aviso('Hay una versión nueva de Golfazo. Actualizando…');
        recordar('crear');
        setTimeout(() => location.reload(), 900);
      } else {
        aviso('No se pudo cargar el creador. Revisá tu conexión y probá de nuevo.');
      }
    });
}
/* Con el juego abierto de antes, el creador puede ser de una versión que ya no está: se actualiza la página y se abre solo */
const recordar = (q: string) => {
  try {
    sessionStorage.setItem('golfazo-abrir', q);
  } catch {
    /* sin permiso */
  }
};
async function hayOtraVersion() {
  if (import.meta.env.DEV) {
    return false;
  }

  try {
    const r = await fetch(location.pathname, { cache: 'reload' });
    return r.ok && !(await r.text()).includes(import.meta.url.split('/').pop()!);
  } catch {
    return false;
  }
}
/** Lo que quedó por abrir antes de actualizar (una sola vez) */
function pendiente() {
  try {
    const q = sessionStorage.getItem('golfazo-abrir');
    sessionStorage.removeItem('golfazo-abrir');
    return q;
  } catch {
    return null;
  }
}
/** Juega el mapa que se está armando, desde el hoyo que se estaba editando */
function probar(m: Mapa, k: number, bot: boolean) {
  luego = null;
  pantalla(null);
  const q = pruebaSana(pref.prueba);
  const l: Ficha[] = [
    bot
      ? { nombre: 'Bot', color: 5, tipo: 'bot' }
      : { nombre: pref.nombre || 'Vos', color: pref.color, tipo: 'humano' }
  ];
  if (!bot) {
    for (let i = 0; i < q.bots; i++) {
      l.push({ nombre: nickLibre(l), color: colorLibre(l), tipo: 'bot' });
    }
  }

  comenzar(
    { prueba: true, modo: 'casual', canchas: [{ i: 0, espejo: false, m }], turnos: false, jugadores: l },
    undefined,
    Math.min(k, m.hoyos.length - 1)
  );
}
/** Bots de la prueba y poderes del hoyo k. Los poderes se cambian en el mapa: si se está probando, hay que volver a sacarlo del creador */
function elegirPrueba(corriendo: boolean, k: number, listo: () => void) {
  if (ed) {
    opcionesPrueba(pruebaSana(pref.prueba), { corriendo, cajas: cajasDelHoyo(ed, k) }, q => {
      pref.prueba = q;
      guardar();
      listo();
    });
  }
}
function volverAlCreador() {
  luego = null;
  terminarColocar();
  apunte = tecla = null;
  const k = p.iH;
  p.cfg.prueba = false;
  vuelta(false);
  pantalla(null);
  hud.ver(false);
  hud.rotulos([]);
  $('#anuncio').replaceChildren();
  if (!ed) {
    menuDemo();
    inicio();
    return;
  }

  ed.k = Math.min(k, ed.mapa.hoyos.length - 1);
  ed.volver();
}
let bVuelta: HTMLElement | null = null;
/** Al probar un mapa: el poder que quieras, sin buscar cajas. Devuelve false si hubo que empezar de nuevo para sumar un rival */
function darmePoder(id: IdPoder): boolean {
  const j = yo()!;
  const l = j.poderes;
  const k = l.indexOf(id);
  if (k >= 0) {
    l.splice(k, 1);
    return true;
  }

  if (!PODERES[id].solo && p.jug.length < 2) {
    const antes = [...l];
    const h = p.iH;
    pref.prueba = pruebaSana({ bots: 1 });
    guardar();
    probar(structuredClone(ed!.mapa), h, false);
    yo()!.poderes = antes;
    aviso(`${PODERES[id].nombre} necesita un rival: se sumó un bot`);
    darmePoder(id);
    return false;
  }

  if (l.length >= MAX_PODERES) {
    l.shift();
  }

  l.push(id);
  sonar('poder', 0.6);
  const r = p.jug.filter(q => q !== j);
  if (id === 'steal' && !r.some(q => q.poderes.length)) {
    r[0].poderes.push(mezclar(IDS.filter(q => q !== 'steal'))[0]);
  } // para robar, alguno tiene que tener

  return true;
}
/** Mientras se prueba un mapa hay un botón para volver a editarlo */
function vuelta(si: boolean) {
  bVuelta?.remove();
  bVuelta = null;
  if (!si) {
    return;
  }

  bVuelta = el(
    `<div class="volver-ed"><button class="b p">${ICONO.lapiz}<span>Seguir editando</span><span class="co">Editar</span></button><button class="b s" data-v="prueba" aria-label="Bots y poderes">${ICONO.bots}<span>Bots y poderes</span><span class="co">Bots</span></button><button class="b s" data-v="mano" aria-label="Darme poderes">${ICONO.poder}<span>Darme poderes</span><span class="co">Poderes</span></button></div>`
  );
  const [a, b, d] = bVuelta.querySelectorAll('button');
  d.hidden = !yo();
  d.onclick = () => {
    if (!yo()) {
      return;
    }

    terminarColocar();
    ventanaMano(() => yo()!.poderes, p.jug.length < 2, darmePoder);
  };

  a.onclick = volverAlCreador;
  b.onclick = () => {
    const k = p.iH;
    elegirPrueba(true, k, () => probar(structuredClone(ed!.mapa), k, false));
  };

  document.body.append(bVuelta);
}
function finPrueba() {
  const j = p.jug[0];
  const bot = j.tipo === 'bot';
  const { n, cuerpo } = ventana(
    j.embocada ? nombreGolpe(j.golpes, p.m.par) : bot ? 'No llegó' : 'No llegaste',
    560
  );
  const hay = !p.ultimoHoyo;
  const m = p.cfg.canchas[0].m!;
  const k = p.iH;
  const otros = p.jug.slice(1);
  vuelta(false);
  cuerpo.append(
    el(
      `<p class="lema">${txt(p.datos.nombre || `Hoyo ${k + 1}`)}: ${j.embocada ? `${bot ? 'el bot embocó' : 'embocaste'} en ${j.golpes}, par ${p.m.par}` : bot ? 'el bot no encontró cómo embocar. Quizás esté muy difícil.' : 'se acabó el tiempo'}.</p>`
    )
  );
  if (otros.length) {
    cuerpo.append(
      el(
        `<ul class="rivales">${[...p.jug]
          .sort((a, b) => +b.embocada - +a.embocada || a.golpes - b.golpes)
          .map(
            q =>
              `<li${q === j ? ' class="yo"' : ''}>${cara(q.color, q.i)}<span>${txt(q.nombre)}</span><b>${q.embocada ? q.golpes : '—'}</b></li>`
          )
          .join('')}</ul>`
      )
    );
  }

  const f = el('<div class="fila"></div>');
  const B = (t: string, ic: string, cl: string, g: () => void) => {
    const b = el(`<button class="b ${cl}">${ic}<span>${t}</span></button>`);
    b.onclick = g;
    f.append(b);
  };

  B('Seguir editando', ICONO.lapiz, 'p', volverAlCreador);
  B('Otra vez', ICONO.turnos, 's', () => probar(m, k, bot));
  if (hay) {
    B('Siguiente hoyo', ICONO.bandera, 's', () => probar(m, k + 1, bot));
  }

  if (!bot) {
    B('Que lo pruebe un bot', ICONO.bots, 's', () => probar(m, k, true));
  } else {
    B('Probarlo yo', ICONO.solo, 's', () => probar(m, k, false));
  }

  B('Bots y poderes', ICONO.ajustes, 's', () =>
    elegirPrueba(true, k, () => probar(structuredClone(ed!.mapa), k, false))
  );
  cuerpo.append(f);
  pantalla(n, true);
}
function verTabla() {
  if (demo) {
    return;
  }

  const { n, cuerpo } = ventana('Puntajes', 820, cerrarModal);
  cuerpo.append(tablaPuntos(p, p.estado !== 'finHoyo'));
  modal(n);
}
/** Ajustes con pestañas: audio, video, ayuda y poderes */
function ajustes(abre = 'audio') {
  const T: [string, string][] = [
    ['audio', 'Audio'],
    ['video', 'Video'],
    ['ayuda', 'Cómo jugar'],
    ['poderes', 'Poderes']
  ];
  const n = el(
    `<section class="vent ajus" style="--an:800px" aria-label="Ajustes"><header><div class="pest" role="tablist">${T.map(([k, t]) => `<button role="tab" data-t="${k}">${t}</button>`).join('')}</div><button class="cierra" aria-label="Cerrar">${ICONO.x}</button></header><div class="cuerpo" role="tabpanel"></div></section>`
  );
  const c = n.querySelector<HTMLElement>('.cuerpo')!;
  n.querySelector<HTMLElement>('.cierra')!.onclick = cerrarModal;
  const audio = () => {
    const o = el('<div class="ops"></div>');
    for (const [k, t, s] of [
      ['vInt', 'Interfaz', 'voto'],
      ['vMun', 'Mundo', 'hoyo'],
      ['vMus', 'Música', '']
    ] as const) {
      const f = el(
        `<label class="op vol">${t}<output></output><input type="range" min="0" max="100" step="5" value="${Math.round(pref[k] * 100)}"><i class="banderin"></i></label>`
      );
      const r = f.querySelector('input')!;
      const ver = () => {
        f.querySelector('output')!.textContent = `${r.value} %`;
        r.style.setProperty('--v', `${r.value}%`);
      };

      ver();
      r.oninput = () => {
        pref[k] = +r.value / 100;
        ver();
        ajustarAudio(pref);
        guardar();
      };

      r.onchange = () => {
        if (s) {
          sonar(s);
        }
      };

      o.append(f);
    }

    return o;
  };

  const video = () => {
    const o = el(
      `<div class="ops"><div class="op"><span>Gráficos</span><div class="seg">${[
        ['auto', 'Automático'],
        ['maxima', 'Máximos'],
        ['alta', 'Altos'],
        ['baja', 'Bajos']
      ]
        .map(([v, t]) => `<button data-x="${v}">${t}</button>`)
        .join(
          ''
        )}</div></div><p class="nota">En automático, si el juego se traba baja de a poco la resolución, las sombras y el resplandor. <b>Máximos</b> suma pisos que reflejan, sombras donde las cosas se tocan y más nitidez: se nota al jugar y pide una buena placa de video.</p></div>`
    );
    const pin = () =>
      o
        .querySelectorAll<HTMLElement>('[data-x]')
        .forEach(b => b.setAttribute('aria-pressed', String(b.dataset.x === pref.calidad)));
    pin();
    o.querySelectorAll<HTMLElement>('[data-x]').forEach(
      b =>
        (b.onclick = () => {
          pref.calidad = b.dataset.x as Calidad;
          esc.imagen.ponerCalidad(pref.calidad);
          guardar();
          pin();
        })
    );
    if (document.documentElement.requestFullscreen) {
      const b = el('<div><button class="b s">Pantalla completa</button></div>');
      b.firstElementChild!.addEventListener('click', () => {
        if (document.fullscreenElement) {
          void document.exitFullscreen();
        } else {
          void document.documentElement
            .requestFullscreen()
            .catch(() => aviso('Este navegador no permite pantalla completa.'));
        }
      });
      o.append(b);
    }

    return o;
  };

  const ver = (k: string) => {
    n.querySelectorAll<HTMLElement>('[data-t]').forEach(b =>
      b.setAttribute('aria-selected', String(b.dataset.t === k))
    );
    c.replaceChildren({ audio, video, ayuda: comoSeJuega, poderes: manualPoderes }[k]!());
    if (!demo && (k === 'audio' || k === 'video')) {
      const s = el(
        `<div class="fila fin"><button class="b s err">${p.cfg.prueba ? 'Seguir editando' : 'Abandonar partida'}</button></div>`
      );
      const b = s.querySelector('button')!;
      b.onclick = () => {
        if (b.dataset.ok || p.cfg.prueba) {
          cerrarModal();
          inicio();
        } else {
          b.dataset.ok = '1';
          b.textContent = 'Tocá de nuevo para abandonar';
        }
      };

      c.append(s);
    }

    $('#modal').scrollTop = 0;
  };

  n.querySelectorAll<HTMLElement>('[data-t]').forEach(b => (b.onclick = () => ver(b.dataset.t!)));
  modal(n);
  ver(abre);
}
/** Tabla al terminar cada hoyo */
function resultados() {
  const manda = !red || red.anfitrion;
  const sig = p.cfg.canchas[p.iC + 1];
  const una = p.jug.filter(j => j.tipo === 'humano');
  const lema =
    una.length === 1
      ? una[0].embocada
        ? nombreGolpe(una[0].golpes, p.m.par)
        : 'Esta se escapó'
      : p.jug.length > 1
        ? (() => {
            const g = Math.min(...p.jug.map(j => j.golpes));
            const l = p.jug.filter(j => j.golpes === g);
            return l.length === 1 ? `${l[0].nombre} ganó el hoyo` : `Empate en ${g}`;
          })()
        : '';
  const { n, cuerpo } = ventana('', 820);
  n.querySelector('h2')!.textContent = lema || 'Puntajes';
  cuerpo.append(
    el(`<p class="lema">${p.datos.nombre} · Hoyo ${p.iT + 1} de ${p.hoyos.length}</p>`),
    tablaPuntos(p, false),
    el('<div class="fila entre"><span class="nota pie"></span><button class="b p g"></button></div>')
  );
  const b = n.querySelector<HTMLButtonElement>('.b.p')!;
  b.textContent = 'Siguiente hoyo';
  const nota = n.querySelector<HTMLElement>('.pie')!;
  if (sig) {
    nota.textContent = `Sigue ${canchaDe(sig).nombre}. Conservás tus poderes.`;
  }

  const ir = () => {
    luego = null;
    avanzarHoyo();
  };

  if (!manda) {
    b.hidden = true;
    nota.textContent = 'El anfitrión pasa al siguiente hoyo.';
  } else {
    b.onclick = ir;
    if (red) {
      nota.textContent = 'Sigue solo en 12 segundos.';
      programar(12, ir);
    }
  }

  pantalla(n, true);
}
function avanzarHoyo() {
  pantalla(null);
  p.siguienteHoyo();
  if (red?.anfitrion) {
    red.enviar({ k: 'hoyo', f: fotoDeLaPartida(p) });
  }
}
/* ---- final: ceremonia en 3D con la tabla y tres salidas. Nada sigue solo: espera a que alguien elija ---- */
let urna: { ops: number[]; votos: Map<string, number>; pintar(): void } | null = null;
function final() {
  if (demo || esc.podio) {
    return;
  }

  luego = null;
  apunte = tecla = null;
  terminarColocar();
  cerrarModal();
  hud.ver(false);
  if (red?.anfitrion) {
    red.enviar({ k: 'fin' });
  }

  const l = posicionesFinales(p);
  esc.cam.picado = false;
  fijo = null;
  conTabla = false;
  alr.terminar();
  esc.serio();
  let ult = 9;
  const G = gala(() => esc.podio?.saltar());
  esc.abrirPodio(
    l.map(x => ({ i: x.j.i, color: x.j.color, puesto: x.puesto, piel: piel(x.j.i) })),
    (puesto, q) => {
      sonar('pique', puesto > 3 ? 0.4 : 1);
      if (puesto > 3) {
        return;
      }

      if (puesto === 1) {
        sonar(l.some(x => x.puesto === 1 && x.j.tipo === 'humano') ? 'carga' : 'fin');
      } else {
        sonar('bloque');
      }

      if (puesto < ult) {
        ult = puesto;
        G.puesto(
          puesto,
          l.filter(x => x.puesto === puesto)
        );
      }

      esc.chispas.emitir(puesto === 1 ? 150 : 36, {
        p: { ...q, y: q.y + 0.4 },
        colores: ['#ff3d5e', '#ffd21f', '#22e06a', '#2f8cff', '#b14dff', '#f2f3f8'],
        velocidad: 3.4,
        sube: puesto === 1 ? 9 : 5.5,
        vida: 2.4,
        gravedad: 6,
        tamano: 0.2,
        papel: true
      });
    },
    q => {
      if (q === 'sale') {
        sonar('trampolin', 0.8);
      } else if (q === 'sube') {
        sonar('torre');
      } else if (q === 'salva') {
        sonar('salva');
      } else {
        sonar('redoble');
        if (ult > 1) {
          G.titulo('¿Quién ganó?', 'Y en el primer puesto…');
        }
      }
    }
  );
  G.titulo(
    'Entrega de premios',
    p.cfg.modo === 'casual' ? canchaDe(p.cfg.canchas[0]).nombre : `Torneo de ${p.hoyos.length} hoyos`
  );
  pantalla(G.n);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    esc.podio!.saltar();
    esc.podio!.saltar();
  }
}
/** La tabla entra sola cuando termina la entrega de premios */
let conTabla = false;
function panelFinal() {
  conTabla = true;
  const l = posicionesFinales(p);
  const casual = p.cfg.modo === 'casual';
  const solo = p.jug.length === 1;
  const manda = !red || red.anfitrion;
  const g = l.filter(x => x.puesto === 1);
  const par = p.pares.reduce((a, b) => a + b, 0);
  const hum = p.jug.filter(j => j.tipo === 'humano');
  const n = el(
    '<section class="vent final" aria-label="Resultado final"><header><h2></h2></header><div class="cuerpo"><p class="lema"></p></div><footer class="salidas"></footer></section>'
  );
  const sal = n.querySelector('.salidas')!;
  const boton = (t: string, ic: string, f: () => void, cl = 's') => {
    const b = el(`<button class="b ${cl}">${ic}<span></span></button>`);
    b.lastElementChild!.textContent = t;
    b.onclick = f;
    sal.append(b);
  };

  n.querySelector('h2')!.textContent = solo
    ? `${l[0].total} golpes`
    : g.length > 1
      ? `Empate: ${g.map(x => x.j.nombre).join(' y ')}`
      : g[0].j.tipo === 'humano' && hum.length === 1
        ? '¡Ganaste!'
        : `¡Ganó ${g[0].j.nombre}!`;
  n.querySelector('.lema')!.textContent =
    `${casual ? canchaDe(p.cfg.canchas[0]).nombre : `Torneo de ${p.hoyos.length} hoyos`} · Par ${par}`;
  const cu = n.querySelector('.cuerpo')!;
  const pr = tiraPremios(p);
  cu.append(tablaFinal(p));
  if (pr) {
    cu.append(pr);
  }

  if (manda) {
    boton('Votar siguiente campo', ICONO.bandera, () => votar(), 'p');
    boton('Jugar de nuevo', ICONO.turnos, otraVez);
    if (red) {
      boton('Volver a la sala', ICONO.red, () => {
        red!.enviar({ k: 'sala' });
        sala();
      });
    }
  } else {
    sal.append(el('<p class="nota">El anfitrión elige cómo sigue: votar, repetir o volver a la sala.</p>'));
  }

  boton('Volver al menú', ICONO.casa, inicio);
  pantalla(n);
}
/** Los mismos jugadores y el mismo modo. En Torneo se sortean hoyos nuevos */
function otraVez() {
  const c = p.cfg;
  if (red) {
    empezarRed({ modo: c.modo, cancha: c.canchas[0].i, cuantas: c.canchas.length, mapa: c.canchas[0].m });
  } else {
    comenzar({
      ...anterior!,
      canchas:
        c.modo === 'torneo'
          ? sortear('torneo', 0, c.canchas.length)
          : c.canchas.map(q => elegida(q.i, q.espejo, q.m))
    });
  }
}
/** Votación de la próxima cancha: cuatro tarjetas sobre una franja, con la cara de quien votó cada una. Se juega en modo casual */
function votar(ops?: number[]) {
  conTabla = true;
  esc.podio?.saltar();
  esc.podio?.saltar();
  const solo = p.jug.length === 1;
  const ultima = p.cfg.canchas[p.cfg.canchas.length - 1];
  const act = ultima.m ? -1 : ultima.i;
  const torneo = p.cfg.modo === 'torneo';
  ops ??= [...mezclar(CANCHAS.map((_, i) => i).filter(i => i !== act)).slice(0, 3), act];
  if (red?.anfitrion) {
    red.enviar({ k: 'votar', ops });
  }

  const votan = red ? [] : p.jug.filter(j => j.tipo === 'humano');
  let turno = 0;
  let cerrado = false;
  const n = el(
    '<section class="voto"><h2>¡Votá!</h2><p class="dice"></p><div class="franja"><div class="canchas"></div></div><div class="fila"><button class="b s" data-t>Volver al podio</button><button class="b s" data-i>Volver al menú</button></div></section>'
  );
  const tit = n.querySelector<HTMLElement>('.dice')!;
  const gr = n.querySelector<HTMLElement>('.canchas')!;
  const votos = new Map<string, number>();
  const bot = ops.map((i, k) => {
    const b = botonCancha(i < 0 ? canchaDe(ultima) : CANCHAS[i], () => {
      if (cerrado) {
        return;
      }

      if (red) {
        if (!red.anfitrion) {
          red.enviar({ k: 'voto', o: k });
        }

        votos.set(red.yo, k);
        if (red.anfitrion) {
          contar();
        } else {
          pintar();
        }
      } else if (turno < votan.length) {
        votos.set(String(votan[turno].i), k);
        turno++;
        if (turno === votan.length) {
          for (const j of p.jug) {
            if (j.tipo === 'bot') {
              votos.set(String(j.i), (Math.random() * ops!.length) | 0);
            }
          }
        }

        contar();
      }

      sonar('voto');
    });
    b.append(el('<span class="votos"></span>'));
    if (i === act) {
      b.querySelector('span')!.firstChild!.textContent += ' otra vez';
    }

    gr.append(b);
    return b;
  });
  const pintar = () => {
    bot.forEach((b, k) => {
      b.querySelector('.votos')!.innerHTML = [...votos]
        .filter(([, v]) => v === k)
        .map(([q]) => {
          const k = red ? red.gente.findIndex(x => x.id === q) : +q;
          const c = red ? red.gente[k]?.color : p.jug[k]?.color;
          return c === undefined ? '' : cara(c, Math.max(0, k));
        })
        .join('');
    });
    if (!cerrado) {
      tit.textContent = red
        ? 'Elegí la próxima cancha: gana la más votada'
        : votan.length > 1 && turno < votan.length
          ? `Vota ${votan[turno].nombre}: ¿cuál sigue?`
          : (solo ? '¿Cuál jugás ahora?' : 'Elegí la próxima cancha: gana la más votada') +
            (torneo ? ' (modo casual)' : '');
    }
  };

  const contar = () => {
    pintar();
    if (cerrado) {
      return;
    }

    if (red) {
      red.enviar({ k: 'votos', v: [...votos] });
    }

    if (red ? red.gente.every(q => votos.has(q.id)) : turno >= votan.length) {
      cerrar();
    }
  };

  const cerrar = () => {
    if (cerrado) {
      return;
    }

    const c = ops!.map((_, k) => [...votos.values()].filter(v => v === k).length);
    const mx = Math.max(...c);
    const w = mezclar(c.map((v, k) => (v === mx ? k : -1)).filter(k => k >= 0))[0];
    if (red) {
      red.enviar({ k: 'gana', o: w });
    }

    ganadora(w, () => {
      if (red) {
        empezarRed({
          modo: 'casual',
          cancha: Math.max(0, ops![w]),
          cuantas: 3,
          mapa: ops![w] < 0 ? ultima.m : undefined
        });
      } else {
        comenzar({
          ...anterior!,
          modo: 'casual',
          canchas: [ops![w] < 0 ? elegida(0, false, ultima.m) : elegida(ops![w])]
        });
      }
    });
  };

  const ganadora = (w: number, f: () => void) => {
    cerrado = true;
    bot.forEach((b, k) => b.classList.add(k === w ? 'gana' : 'pierde'));
    tit.textContent = `Sigue ${(ops![w] < 0 ? canchaDe(ultima) : CANCHAS[ops![w]]).nombre}`;
    sonar('bloque');
    programar(solo ? 0.6 : 1.8, f);
  };

  urna = { ops, votos, pintar };
  (urna as unknown as { ganadora: typeof ganadora }).ganadora = ganadora;
  if (red?.anfitrion) {
    recibirVoto = (id, o) => {
      votos.set(id, o);
      contar();
    };

    programar(26, cerrar);
  }

  n.querySelector<HTMLElement>('[data-i]')!.onclick = inicio;
  const vuelve = n.querySelector<HTMLElement>('[data-t]')!;
  vuelve.hidden = !!red;
  vuelve.onclick = () => {
    luego = null;
    urna = null;
    panelFinal();
  };

  pintar();
  pantalla(n, true);
}
let recibirVoto: (id: string, o: number) => void = () => {};
/* ---------- en línea ---------- */
const estSala = {
  modo: 'casual' as 'casual' | 'torneo',
  cancha: 0,
  cuantas: 3,
  bots: 0,
  mapa: undefined as Mapa | undefined
};
let enPartida = false;
function enLinea() {
  const cod = (params.get('sala') || '').toUpperCase();
  const n = el(
    `<section class="vent" style="--an:520px"><header><h2>En línea</h2></header><div class="cuerpo"><p class="nota">Se conectan los navegadores directamente entre sí. Quien crea la sala tiene que dejar el juego abierto.</p><label class="op">Tu nombre<input class="codin" style="letter-spacing:0;text-transform:none;font-size:1.1rem;height:48px" maxlength="12" autocomplete="off"></label><button class="b p g" data-c>Crear una sala</button><div class="fila"><input class="codin cre" style="width:auto;min-width:0" maxlength="5" placeholder="CÓDIGO" aria-label="Código de la sala" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="b g" data-u>Unirse</button></div><p class="err" role="alert"></p><div><button class="b s" data-v>Volver</button></div></div></section>`
  );
  const [nom, c] = n.querySelectorAll('input');
  const err = n.querySelector('.err')!;
  const bs = n.querySelectorAll<HTMLButtonElement>('button');
  nom.value = pref.nombre;
  c.value = cod;
  const probar = async (f: () => Promise<Sala>) => {
    pref.nombre = nom.value.trim();
    guardar();
    err.textContent = '';
    bs.forEach(b => (b.disabled = true));
    try {
      red = await f();
      conectar(red);
      if (red.anfitrion) {
        sala();
      } else {
        const w = ventana('Conectado', 460);
        w.cuerpo.append(el('<p>Esperando los datos de la sala…</p>'));
        pantalla(w.n, true);
      }
    } catch (e) {
      const t = (e as { type?: string }).type;
      err.textContent =
        t === 'network' || t === 'server-error'
          ? 'No se pudo contactar al servidor de salas. Revisá tu conexión y probá de nuevo.'
          : (e as Error).message || 'No se pudo conectar.';
      bs.forEach(b => (b.disabled = false));
    }
  };

  n.querySelector<HTMLElement>('[data-c]')!.onclick = () =>
    probar(() => Sala.crear(nom.value || 'Anfitrión', pref.color));
  const unir = () => {
    if (c.value.trim().length < 5) {
      err.textContent = 'El código tiene 5 letras o números.';
      return;
    }

    void probar(() => Sala.unirse(c.value, nom.value || 'Invitado', pref.color));
  };

  n.querySelector<HTMLElement>('[data-u]')!.onclick = unir;
  c.onkeydown = e => {
    if (e.key === 'Enter') {
      unir();
    }
  };

  n.querySelector<HTMLElement>('[data-v]')!.onclick = inicio;
  pantalla(n, true);
  if (cod) {
    (nom.value ? n.querySelector<HTMLElement>('[data-u]')! : nom).focus();
  }
}
function conectar(r: Sala) {
  r.alCerrar = m => {
    red = null;
    inicio();
    modal(avisoModal(m));
  };

  r.alCambio = () => {
    r.enviar({ k: 'gente', g: r.gente, s: { ...estSala, mapa: undefined }, j: enPartida });
    if (r.anfitrion && !enPartida) {
      sala();
    }

    for (const q of r.gente) {
      if (enPartida && q.id !== r.yo && !p.jug.some(j => j.red === q.id)) {
        if (!avisados.has(q.id)) {
          avisados.add(q.id);
          r.enviarA(q.id, { ...paquete(), f: fotoDeLaPartida(p) });
          aviso(`${q.nombre} entró a mirar`);
        }
      }
    }
  };

  r.alSalir = id => {
    const j = p.jug.find(q => q.red === id);
    if (j && enPartida) {
      hud.anotar({ hoyo: p.iT + 1, texto: '{a} se desconectó', a: j });
      retirarJugador(p, j);
    }
  };

  r.alMensaje = (m, de) => {
    try {
      mensaje(m, de);
    } catch (e) {
      console.warn('Mensaje de red descartado', e);
    }
  };
}
const avisados = new Set<string>();
const avisoModal = (t: string) => {
  const { n, cuerpo } = ventana('Fin de la conexión', 420);
  cuerpo.append(el('<p></p>'), el('<button class="b p">Entendido</button>'));
  n.querySelector('p')!.textContent = t;
  n.querySelector<HTMLElement>('.b')!.onclick = cerrarModal;
  return n;
};
const paquete = (): Mensaje => ({
  k: 'partida',
  m: p.cfg.modo,
  c: p.cfg.canchas,
  j: p.jug.map(j => ({ nombre: j.nombre, color: j.color, bot: j.tipo === 'bot', red: j.red || '' }))
});
/** Sala de espera */
function sala() {
  const r = red!;
  enPartida = false;
  avisados.clear();
  if (!demo) {
    hud.ver(false);
    menuDemo();
  }

  const url = `${location.origin}${location.pathname}?sala=${r.codigo}${params.has('broker') ? '&broker=' + params.get('broker') : ''}`;
  const n = el(
    `<section class="vent" style="--an:780px"><header><h2>Sala</h2></header><div class="cuerpo"><div class="fila entre"><div><p class="nota">Código de la sala</p><div class="codigo">${r.codigo}</div></div><button class="b" data-l>Copiar enlace</button></div><div class="fila" data-g></div><div data-c></div><div class="fila entre"><button class="b s" data-v>Salir de la sala</button></div></div></section>`
  );
  const g = n.querySelector<HTMLElement>('[data-g]')!;
  const l = n.querySelector<HTMLElement>('[data-l]')!;
  g.innerHTML =
    r.gente
      .map(
        (q, i) =>
          `<span class="fila" style="gap:8px;font-weight:700">${cara(q.color, i)}${txt(q.nombre)}${q.id === r.yo ? ' (vos)' : ''}</span>`
      )
      .join('') +
    (r.gente.length > 8
      ? '<span class="nota">Juegan los primeros 8; el resto mira y entra en la próxima ronda.</span>'
      : '');
  l.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      l.textContent = 'Enlace copiado';
    } catch {
      const i = el<HTMLInputElement>(
        '<input class="codin" style="font-size:.9rem;letter-spacing:0;text-transform:none" readonly>'
      );
      i.value = url;
      l.replaceWith(i);
      i.select();
    }
  };

  n.querySelector<HTMLElement>('[data-v]')!.onclick = inicio;
  if (r.anfitrion) {
    const mx = 8 - Math.min(8, r.gente.length);
    estSala.bots = Math.min(estSala.bots, mx);
    const f = el(
      `<div class="fila"><b>Bots</b><button class="b s i" aria-label="Menos bots">−</button><span class="num" style="font-size:1.4rem;font-weight:900;min-width:1em;text-align:center"></span><button class="b s i" aria-label="Más bots">+</button></div>`
    );
    const [me, ma] = f.querySelectorAll('button');
    const num = f.querySelector('.num')!;
    const ver = () => {
      num.textContent = String(estSala.bots);
      me.disabled = estSala.bots < 1;
      ma.disabled = estSala.bots >= mx;
    };

    me.onclick = () => {
      estSala.bots--;
      ver();
    };

    ma.onclick = () => {
      estSala.bots++;
      ver();
    };

    ver();
    n.querySelector('[data-c]')!.append(f, selector(estSala, true));
    const b = el('<button class="b p g">Empezar</button>');
    b.onclick = () => empezarRed(estSala);
    n.querySelector('.cuerpo')!.lastElementChild!.append(b);
  } else {
    n.querySelector('[data-c]')!.append(
      el('<p class="lema">Esperando a que el anfitrión empiece la partida.</p>')
    );
  }

  pantalla(n, true);
}
/** El mapa propio que manda el anfitrión se revisa igual que un archivo */
const recibirMapa = (m: unknown): Mapa => leer({ golfazo: VERSION, mapa: m });
function empezarRed(s: { modo: 'casual' | 'torneo'; cancha: number; cuantas: number; mapa?: Mapa }) {
  const r = red!;
  const l: Ficha[] = r.gente.slice(0, 8).map((q: Persona) => ({
    nombre: q.nombre,
    color: q.color,
    tipo: q.id === r.yo ? 'humano' : 'remoto',
    red: q.id
  }));
  for (let i = 0; i < estSala.bots && l.length < 8; i++) {
    l.push({ nombre: nickLibre(l), color: colorLibre(l), tipo: 'bot' });
  }

  enPartida = true;
  avisados.clear();
  for (const q of r.gente) {
    avisados.add(q.id);
  }

  comenzar({
    modo: s.modo,
    canchas: sortear(s.modo, s.cancha, s.cuantas, s.mapa),
    jugadores: l,
    turnos: false
  });
  r.enviar(paquete());
}
function mensaje(m: Mensaje, de: string) {
  const r = red!;
  if (r.anfitrion) {
    if (m.k === 'av' && enPartida) {
      const a = m.r as AvisoRed;
      if (p.jug[a.j]?.red !== de) {
        return;
      }

      r.enviar(m, de);
      recibirAviso(p, a);
    } else if (m.k === 'pos' && enPartida) {
      const l = (m.l as number[][]).filter(q => p.jug[q[0]]?.red === de);
      r.enviar({ k: 'pos', l }, de);
      posiciones(l);
    } else if (m.k === 'voto') {
      recibirVoto(de, Number(m.o) | 0);
    }

    return;
  }

  switch (m.k) {
    case 'gente':
      r.gente = m.g as Persona[];
      Object.assign(estSala, m.s);
      if (!m.j && !enPartida) {
        sala();
      }

      break;
    case 'partida': {
      enPartida = true;
      const c: Config = {
        modo: m.m as 'casual',
        canchas: (m.c as CanchaElegida[]).map(q => (q.m ? { ...q, m: recibirMapa(q.m) } : q)),
        turnos: false,
        jugadores: (m.j as { nombre: string; color: number; red: string }[]).map(j => ({
          nombre: j.nombre,
          color: j.color,
          tipo: j.red === r.yo ? 'humano' : 'remoto',
          red: j.red
        }))
      };
      comenzar(c, m.f as Foto | undefined);
      if (m.f) {
        p.empezar();
        esc.cam.saltarIntro();
      }

      if (espectador()) {
        aviso('Estás mirando: entrás en la próxima ronda');
      }

      break;
    }
    case 'av':
      if (enPartida) {
        recibirAviso(p, m.r as AvisoRed);
      }

      break;
    case 'pos':
      posiciones(m.l as number[][]);
      break;
    case 'hoyo': {
      const f = m.f as Foto;
      luego = null;
      pantalla(null);
      p.pares = [...f.pares];
      p.nHoyo = f.nHoyo;
      f.j.forEach((q, i) => {
        p.jug[i].tarjeta = [...q.t];
        p.jug[i].usados = q.us;
        p.jug[i].caidas = q.ca;
        p.jug[i].poderes = [...q.po];
      });
      p.iniciarHoyo(f.iC, f.iH);
      break;
    }
    case 'fin':
      final();
      break;
    case 'votar':
      final();
      votar(m.ops as number[]);
      break;
    case 'votos':
      if (urna) {
        urna.votos.clear();
        for (const [a, b] of m.v as [string, number][]) {
          urna.votos.set(a, b);
        }

        urna.pintar();
      }

      break;
    case 'gana':
      (urna as unknown as { ganadora(w: number, f: () => void): void } | null)?.ganadora(
        Number(m.o),
        () => {}
      );
      break;
    case 'sala':
      sala();
      break;
  }
}
function posiciones(l: number[][]) {
  for (const [i, x, y, z, vx, vy, vz] of l) {
    const j = p.jug[i];
    if (!j || p.propio(j)) {
      continue;
    }

    const q = { p: { x, y, z }, v: { x: vx, y: vy, z: vz }, t: performance.now() };
    remoto.set(i, q);
    j.bola.p = { ...q.p };
    j.bola.v = { ...q.v };
  }
}
const R2 = (v: number) => Math.round(v * 1000) / 1000;
function mandarPosiciones(dt: number) {
  if (!red || demo || !enPartida || (tPos += dt) < 0.06) {
    return;
  }

  tPos = 0;
  const l = p.jug
    .filter(j => p.propio(j) && (j.fase === 'rueda' || j.fase === 'cae'))
    .map(j => [
      j.i,
      R2(j.bola.p.x),
      R2(j.bola.p.y),
      R2(j.bola.p.z),
      R2(j.bola.v.x),
      R2(j.bola.v.y),
      R2(j.bola.v.z)
    ]);
  if (l.length) {
    red.enviar({ k: 'pos', l });
  }
}
/* ---------- bucle ---------- */
function avanzar(dt: number) {
  if (tLuego > 0 && luego) {
    tLuego -= dt;
    if (tLuego <= 0) {
      const f = luego;
      luego = null;
      f();
    }
  }

  if (hayModal() && !red && !demo) {
    return;
  }

  if (!demo && p.estado === 'intro' && !esc.cam.enIntro) {
    p.empezar();
  }

  // cuando ya terminaron todas las personas, los bots se apuran; salvo que alguna todavía tenga poderes para tirarles
  const hum = p.jug.filter(j => j.tipo === 'humano' || j.tipo === 'remoto');
  const vel =
    !demo &&
    !red &&
    hum.length &&
    hum.every(j => j.fase === 'listo') &&
    !fijo &&
    !coloca &&
    (apurar || !conPoderes().length)
      ? 3.5
      : 1;
  acum += dt * vel;
  const j = yo();
  if (j?.prox.twisted && p.puede(j)) {
    gt += dt * 3.2;
  } else {
    gt = 0;
  }

  if (tecla?.carga) {
    tecla.f += tecla.sube * dt * 0.85;
    if (tecla.f >= 1) {
      tecla.f = 1;
      tecla.sube = -1;
    } else if (tecla.f <= 0) {
      tecla.f = 0;
      tecla.sube = 1;
    }
  }

  let n = 0;
  while (acum >= F.DT && n < 260) {
    if (acum < F.DT * 2) {
      for (const q of p.jug) {
        previos.set(q.i, { ...q.bola.p });
      }
    }

    const e = p.estado;
    p.paso();
    acum -= F.DT;
    n++;
    if (p.estado !== e) {
      acum = 0;
      break;
    }
  }

  if (j && !demo && j.fase === 'apunta' && p.puede(j)) {
    const s = Math.ceil(j.reloj);
    if (s <= 10 && s > 0 && s !== ultTic) {
      ultTic = s;
      sonar('tictac', 0.8);
    }
  }

  if (
    coloca &&
    ((coloca.j !== j && !p.esperando(coloca.j)) ||
      (!p.puede(coloca.j) && !p.esperando(coloca.j)) ||
      !coloca.j.poderes.includes(coloca.id))
  ) {
    terminarColocar();
  }

  mandarPosiciones(dt);
}
/** Personas de este equipo que ya embocaron y todavía pueden usar algún poder */
const conPoderes = () =>
  p.jug.filter(j => j.tipo === 'humano' && p.esperando(j) && j.poderes.some(k => !motivoNoUsar(p, j, k)));
function vista(j: Jugador, dt: number): V3 {
  const b = apoyo(j, dt);
  const q = viajes.get(j.i);
  if (!q) {
    return b;
  }

  q.t += dt / 0.75;
  const c = VIVO[j.color];
  if (q.t >= 1) {
    viajes.delete(j.i);
    esc.chispas.emitir(22, {
      p: b,
      colores: [c, '#ffffff'],
      velocidad: 2.6,
      sube: 2.4,
      vida: 0.55,
      tamano: 0.11,
      luz: 2
    });
    const y = esc.altura(b.x, b.z);
    if (y === y) {
      esc.estela.salpicar({ ...b, y }, 1.2, esc.pintable, c, 0.7);
    }

    return b;
  }

  const k = q.t * q.t * (3 - 2 * q.t);
  const dx = b.x - q.de.x;
  const dz = b.z - q.de.z;
  const d = Math.hypot(dx, dz) || 1;
  const s = Math.sin(Math.PI * k);
  const l = Math.min(2.6, d * 0.24) * s;
  const r = {
    x: q.de.x + dx * k - (dz / d) * l,
    y: q.de.y + (b.y - q.de.y) * k + s * (1 + d * 0.13),
    z: q.de.z + dz * k + (dx / d) * l
  }; // cada una abre para su lado: no se chocan
  esc.chispas.emitir(3, {
    p: r,
    colores: [c, '#ffffff'],
    velocidad: 0.5,
    sube: 0.2,
    vida: 0.5,
    gravedad: 0,
    tamano: 0.12,
    luz: 2.4
  });
  return r;
}
function apoyo(j: Jugador, dt: number): V3 {
  const b = j.bola.p;
  if (!p.propio(j)) {
    const q = remoto.get(j.i);
    let o = b;
    if (q && j.fase === 'rueda') {
      const e = Math.min(0.14, (performance.now() - q.t) / 1000);
      o = { x: q.p.x + q.v.x * e, y: q.p.y + q.v.y * e, z: q.p.z + q.v.z * e };
    }

    const v = vistas.get(j.i);
    if (!v || Math.hypot(v.x - o.x, v.z - o.z) > 4) {
      vistas.set(j.i, { ...o });
      return o;
    }

    const k = Math.min(1, dt * 16);
    v.x += (o.x - v.x) * k;
    v.y += (o.y - v.y) * k;
    v.z += (o.z - v.z) * k;
    return v;
  }

  const a = previos.get(j.i);
  const k = acum / F.DT;
  if (!a || Math.hypot(a.x - b.x, a.z - b.z) > 1 || k >= 1 || k < 0) {
    return b;
  }

  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
}
const EFECTOS: Efecto[] = [
  'super',
  'fun',
  'ghost',
  'magnet',
  'steady',
  'chip',
  'zany',
  'guess',
  'sticky',
  'twisted',
  'toomany',
  'reversi'
];
function dibujar(dt: number) {
  if (esc.podio) {
    if (!conTabla && esc.podio.listo) {
      panelFinal();
    }

    const f = document.querySelector('.final')?.getBoundingClientRect();
    const al = f && f.width < innerWidth * 0.8;
    const pla = f ? null : document.querySelector('.placa')?.getBoundingClientRect();
    esc.tapa = !f
      ? { x: 0, y: pla ? Math.min(0.3, ((innerHeight - pla.top) / innerHeight) * 0.8) : 0 }
      : al
        ? { x: (innerWidth - f.left) / innerWidth, y: 0 }
        : { x: 0, y: (innerHeight - f.top) / innerHeight };
    esc.dibujar(dt, { foco: { x: 0, y: 0, z: 0 }, rapida: false, tiempo: 0, cajas: [], cerca: [] });
    const tot = posicionesFinales(p);
    hud.rotulos([]);
    rotulosPodio(
      f
        ? esc.podio
            .cabezas()
            .map(c => ({ ...tot.find(x => x.j.i === c.i)!, abajo: c.abajo, ...esc.aPantalla(c.p) }))
        : []
    );
    tocarMusica();
    return;
  }

  rotulosPodio([]);
  esc.cam.picado = !!fijo && !demo;
  const m: Mundo = p.m;
  const j = yo();
  const act = p.turno || j;
  const vs = new Map(
    p.jug.map(q => {
      const v = vista(q, dt);
      dibujada.set(q.i, { ...v });
      return [q.i, v];
    })
  );
  const puede = !!j && p.puede(j) && !esc.cam.enIntro;
  if (fijo) {
    fijo.t -= dt;
    if (fijo.t <= 0 && !p.cfg.turnos) {
      fijo = null;
      if (p.estado === 'juego') {
        seguido = p.jug.find(q => q.fase !== 'listo') ?? null;
      }
    }
  }

  if (seguido?.fase === 'listo') {
    seguido = p.jug.find(q => q.fase !== 'listo') ?? seguido;
  }

  if (espectador() && !seguido) {
    seguido = p.jug.find(q => q.fase !== 'listo') ?? null;
  }

  // foco de la cámara
  const h = copaCerca(m, (fijo?.p ?? act?.bola.p) || m.salida);
  const q = act && act.fase !== 'listo' ? act : p.cfg.turnos ? act : seguido;
  let foco: V3 = demo
    ? menu.moverCamara(dt, i => {
        const b = p.jug[i];
        return b && b.fase !== 'listo' && b.fase !== 'cae' ? vs.get(b.i)! : null;
      })
    : fijo
      ? fijo.p
      : q
        ? { ...vs.get(q.i)! }
        : h;
  if (q && !fijo && !demo) {
    foco.y = Math.max(foco.y, q.previa.p.y - 2.2);
  }

  if (p.estado === 'finHoyo' && !demo) {
    foco = h;
  }

  focoActual = foco;
  if (demo) {
    menu.actualizar(dt);
  }

  const efec = (b: Jugador) => (b.fase === 'rueda' && !b.empujado ? b.tiro : b.prox);
  const enCopa = (b: Jugador) => b.embocada && b.tCopa < T_COPA;
  const seVe = (b: Jugador) =>
    (b.fase !== 'listo' || enCopa(b)) &&
    (b.salio || b === act || demo) &&
    (conRivales || demo || b === act || b === q);
  esc.bolas.poner(
    p.jug.map((b): VistaBola => ({
      jugador: b.i,
      color: b.color,
      p: vs.get(b.i)!,
      v: b.bola.v,
      w: b.bola.w,
      radio: b.bola.r * (b.embocada ? Math.max(0.01, Math.min(1, (T_COPA - b.tCopa) * 3)) : 1),
      propia: p.propio(b),
      visible: seVe(b),
      rueda: b.fase === 'rueda' || b.fase === 'cae' || enCopa(b),
      cae: b.fase === 'cae',
      efectos: efec(b),
      piel: piel(b.i),
      repele: b.repele > 0 && b.fase !== 'listo',
      gas: b.gas > 0,
      traba: b.fase === 'rueda' ? b.traba / T_TRABA : 0
    })),
    dt
  );
  esc.poderes.actualizar(p.en, dt);
  moverPrevia();
  // puntería: el aro del piso avisa que podés tirar; el tirador y las puntas aparecen al estirar
  const ap = puede && !coloca ? (apunte ?? tecla) : null;
  const f = ap?.f ?? 0;
  lienzo.className = coloca ? 'pone' : apunte || punteros.size ? 'arrastra' : puede ? 'apunta' : '';
  if ((j && puede && !coloca && !j.prox.guess && esc.cam.modo === 1) || (j && ap && !j.prox.guess)) {
    const { miras } = punteria(j!, ap ? ap.ang : esc.cam.yawActual, f);
    const mods = p.mods(j!);
    if (mods.chip && f > 0) {
      for (const q of miras) {
        q.arco = vuelo(m, j!.bola, Math.cos(q.dir), -Math.sin(q.dir), Math.max(0.03, f), mods, p.en);
      }
    } // Chip Shot: el camino por el aire, con la física del tiro

    esc.mira.poner({
      p: vs.get(j!.i)!,
      radio: j!.bola.r,
      fuerza: f,
      tira: !!ap,
      miras,
      altura: esc.altura,
      t: esc.reloj,
      escala: esc.cam.modo === 2 ? 1.7 : 1
    });
  } else {
    esc.mira.ocultar();
  }

  const van = ap && !j?.prox.guess ? puntas(f) : 0;
  if (van !== escalon) {
    if (van) {
      sonar('tension', van / PUNTAS);
      if (van > escalon) {
        navigator.vibrate?.(5);
      }
    }

    escalon = van;
  } // un tic por cada punta

  const cercanas = p.jug.filter(b => (b.fase !== 'listo' && b.salio) || enCopa(b));
  const cerca = m.hoyos.map(h =>
    Math.min(9, ...cercanas.map(b => Math.hypot(h.x - b.bola.p.x, h.z - b.bola.p.z)))
  );
  const vb = q ? Math.hypot(q.bola.v.x, q.bola.v.z) : 0;
  const h1 = document.querySelector<HTMLElement>('.logo');
  if (h1) {
    const r = h1.getBoundingClientRect();
    const S = parseFloat(getComputedStyle(h1).fontSize);
    const L = esc.conLogo();
    if (!L.visible) {
      L.entrar();
    }

    L.ubicar(r.left + r.width / 2, r.bottom - S * 0.52, S, innerWidth, innerHeight);
  } else {
    esc.logo?.salir();
  }

  esc.dibujar(dt, {
    foco,
    rapida: vb > 6,
    tiempo: p.en.t + (p.estado === 'juego' ? acum : 0),
    cajas: p.bloques,
    cerca
  });
  if (!demo) {
    alr.actualizar(dt, p.estado === 'juego' && !esc.cam.enIntro);
  }

  if (!demo && p.cancha.clima && (prox -= dt) <= 0) {
    const c = p.cancha.clima;
    prox = c.cada * (0.7 + Math.random() * 0.6);
    const s = c.sucesos.filter(k => !esc.sorpresas.activa(k as IdFenomeno));
    if (s.length) {
      esc.sorpresas.lanzar(s[(Math.random() * s.length) | 0] as IdFenomeno);
    }
  } // un mapa puede traer sus propias sorpresas en el cielo

  if (!demo) {
    hud.actualizar(p, j, esc.cam.modo, coloca && { jugador: coloca.j.i, id: coloca.id });
    coloca?.pintar?.();
    const tactil = matchMedia('(hover:none)').matches;
    if (coloca) {
      hud.pista(
        pideRival()
          ? coloca.id === 'swap' && !blancos().length
            ? 'Esperá a que alguna pelota rival quede quieta'
            : `Tocá la pelota de un rival o elegilo en la lista`
          : coloca.p && coloca.mal
            ? coloca.mal
            : coloca.id === 'wind'
              ? coloca.fijo
                ? coloca.lejos
                  ? 'Soltá para que sople hacia ahí'
                  : 'Ahora arrastrá hacia dónde sopla'
                : tactil
                  ? 'Tocá dónde nace la ráfaga y arrastrá hacia dónde sopla'
                  : 'Hacé clic donde nace la ráfaga y arrastrá hacia dónde sopla'
              : `Elegí dónde va ${PODERES[coloca.id].nombre}`,
        ['cancelar']
      );
    } else if (ap || p.estado !== 'juego') {
      hud.pista('');
    } else if (puede && j!.prox.guess) {
      hud.pista('Guess Work: tirás a ciegas');
    } else if (puede && !pref.visto) {
      hud.pista(
        tactil
          ? 'Arrastrá hacia atrás desde cualquier parte y soltá. Con dos dedos girás la cámara'
          : 'Arrastrá hacia atrás desde cualquier parte y soltá. Con el botón derecho girás la cámara'
      );
    } else if (!fijo && !p.cfg.turnos && conPoderes().length) {
      hud.pista(
        `${j?.embocada ? 'Ya embocaste' : 'Terminaste el hoyo'}: podés seguir usando tus poderes`,
        red ? ['seguir'] : ['seguir', 'apurar']
      );
    } else if (
      !p.cfg.turnos &&
      (!act || act.fase === 'listo') &&
      !fijo &&
      seguido &&
      seguido.fase !== 'listo'
    ) {
      hud.pista(`Mirando a ${txt(seguido.nombre)}`, ['seguir']);
    } else {
      hud.pista('');
    }

    const bl = blancos();
    hud.rotulos(
      p.estado === 'finHoyo'
        ? []
        : p.jug
            .filter(
              b =>
                seVe(b) && (b !== act || b.prox.super || b.prox.fun || (b.tiro.super && b.fase === 'rueda'))
            )
            .map((b): Rotulo & { z: number } => {
              const v = vs.get(b.i)!;
              const e = efec(b);
              const s = esc.aPantalla({ ...v, y: v.y + b.bola.r + 0.22 });
              return {
                j: b,
                efectos: EFECTOS.filter(k => e[k]),
                nombre:
                  b === act || s.z >= 1 || s.x < 0 || s.y < 0 || s.x > innerWidth || s.y > innerHeight
                    ? 0
                    : nombre(b, dt),
                blanco: bl.includes(b),
                mira: coloca?.mira === b.i,
                ...s
              };
            })
            .filter(b => b.z < 1 && (b.nombre || b.blanco || b.efectos.length))
    );
  } else {
    hud.rotulos([]);
  }

  tocarMusica();
}
let ult = performance.now();
function cuadro(t: number) {
  requestAnimationFrame(cuadro);
  const ms = t - ult;
  ult = t;
  const dt = Math.min(0.1, Math.max(0, ms / 1000));
  esc.imagen.medir(ms);
  if (ed?.vivo) {
    cuadroDelEditor(ed, dt);
    return;
  }

  avanzar(dt);
  dibujar(dt);
} // medir puede cambiar la resolución y eso borra la imagen: va antes de dibujar
// en línea la partida sigue aunque la pestaña quede oculta
let tAspa = 0;
let ultO = 0;
setInterval(() => {
  const t = performance.now();
  if (document.hidden && red && !demo) {
    avanzar(Math.min(1.5, (t - ultO) / 1000));
  }

  ultO = t;
}, 250);
if (params.has('prueba')) {
  Object.assign(window, {
    gm: {
      get p() {
        return p;
      },
      get esc() {
        return esc;
      },
      get red() {
        return red;
      },
      get coloca() {
        return coloca;
      },
      yo,
      tirar,
      punteria,
      planear,
      suelo,
      F,
      nivelSalida,
      comenzar,
      hud,
      usarPoder: tocarPoder,
      apunte: () => apunte,
      get demo() {
        return demo;
      },
      avanzar,
      menu,
      alr,
      final,
      get ed() {
        return ed;
      }
    }
  });
}
// las banderas y los "?" se dibujan con la fuente del juego: hay que esperarla
void Promise.race([document.fonts.load('40px Bungee', '?1'), new Promise(ok => setTimeout(ok, 2500))])
  .catch(() => {})
  .then(() => {
    inicio();
    if (params.has('sala')) {
      enLinea();
    } else if (pendiente() === 'crear') {
      creador();
    }

    ult = performance.now();
    requestAnimationFrame(cuadro);
  });
