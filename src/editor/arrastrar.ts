/* Arrastrar piezas y soltarlas en su lugar */

import { ADORNOS } from '../escena/adornos/adornos';
import { aDatos } from '../mapas/aDatos';
import { encima } from '../mapas/altura';
import { libreId } from '../mapas/arreglar';
import { enganchar } from '../mapas/enganche';
import { mover } from '../mapas/mover';
import { aHoyo, aPieza, con, esCamino, esVista, vaEnPiso } from '../mapas/piezas';
import { foto, pisoCerca, tapones } from '../mapas/tapar';
import type { Pieza } from '../mapas/tipos';
import { compilar } from '../mundo/compilar';
import { suelo } from '../mundo/suelo';
import { sonar } from '../sonido/sonar';
import { numeroDeGrupo } from './copiar';
import { quitarPiezas } from './quitar';
import { buscarLugarLibre } from './agregar';
import {
  altoDePieza,
  alturaDelPiso,
  armarFantasma,
  armarHoyo,
  pisoMasCerca,
  soltarFantasma,
  torreDebajo
} from './armar';
import { puntoDelHoyo } from './camara';
import type { Editor } from './editor';
import { elegirHerramienta } from './elegir';
import type { Ficha } from './paleta';
import { quitarDemostracion, yaVioLaMano } from './paneles';
import { G, hechas, r2, type Gesto } from './tipos';

/* ---- arrastrar piezas ---- */
/** Agarra lo elegido, con todo lo que tenga apoyado encima */
export function agarrarPiezas(ed: Editor, p: Pieza, x: number, y: number) {
  const C = ed.elegidas;
  const l = [...C, ...encima(C.filter(esCamino), ed.hoyo.piezas).filter(q => !ed.seleccion.has(q.i))].filter(
    q => !q.fija || ed.seleccion.has(q.i)
  );
  const h = esCamino(p) ? altoDePieza(ed, p) : altoDePieza(ed, p);
  const q = puntoDelHoyo(ed, x, y, h) ?? [p.x, p.v];
  ed.gesto = {
    t: 'mover',
    l,
    p,
    ini: hechas(p),
    x: q[0],
    v: q[1],
    h,
    nueva: null,
    d: hechas(p),
    en: null,
    basura: false
  };
  armarHoyo(ed, new Set(l.map(a => a.i)));
  armarFantasma(ed, l);
  ed.raiz.classList.add('moviendo');
  ponerPiezas(ed, ed.gesto as Extract<Gesto, { t: 'mover' }>);
  sonar('voto');
}
export function crearPieza(ed: Editor, f: Ficha): Pieza {
  return { i: libreId(ed.hoyo), t: f.tipo, x: 0, v: 0, h: 0, g: 0, ...structuredClone(f.medidas) };
}
/** Una ficha arrastrada desde la paleta */
export function agarrarFicha(ed: Editor, f: Ficha, x: number, y: number) {
  const h = alturaBase(ed);
  const p = crearPieza(ed, f);
  const q = puntoDelHoyo(ed, x, y, h) ?? [0, 0];
  p.x = r2(q[0]);
  p.v = r2(q[1]);
  p.h = f.tipo === 'torre' || f.tipo === 'gente' || f.tipo === 'adorno' ? r2(h - 0.6) : h;
  if (f.tipo === 'portal') {
    p.par = colorDeParLibre(ed);
  }

  const g: Extract<Gesto, { t: 'mover' }> = {
    t: 'mover',
    l: [p],
    p,
    ini: hechas(p),
    x: q[0],
    v: q[1],
    h,
    nueva: f,
    d: hechas(p),
    en: null,
    basura: false
  };
  elegirHerramienta(ed, 'mano');
  ed.gesto = g;
  armarFantasma(ed, [p]);
  ed.raiz.classList.add('moviendo');
  quitarDemostracion(ed);
  arrastrarPiezas(ed, x, y, false);
  sonar('voto');
}
export function alturaBase(ed: Editor) {
  const c = ed.una && esCamino(ed.una) ? ed.una : ed.hoyo.piezas.filter(esCamino).pop();
  return c ? r2(c.h + (con(c).su || 0)) : 0;
}
export function colorDeParLibre(ed: Editor) {
  return ed.hoyo.piezas.reduce((a, p) => (p.t === 'portal' ? Math.max(a, (p.par ?? 0) + 1) : a), 0);
}
export function aLaGrilla(ed: Editor, n: number, libre: boolean) {
  const p = ed.facil ? 0.5 : ed.paso;
  return !p || libre ? n : r2(Math.round(n / p) * p);
}
export function arrastrarPiezas(ed: Editor, x: number, y: number, libre: boolean) {
  const g = ed.gesto;
  if (g?.t !== 'mover') {
    return;
  }

  ed.cursor = { x, y };
  const q = puntoDelHoyo(ed, x, y, g.h);
  if (!q) {
    return;
  }

  const d = g.d;
  const t0 = g.ini;
  const caja = ed.raiz.querySelector('.ed-abajo')!.getBoundingClientRect();
  g.basura = y > caja.top + 6 && x > caja.left;
  ed.raiz.classList.toggle('tira', g.basura);
  d.x = r2(t0.x + q[0] - g.x);
  d.v = r2(t0.v + q[1] - g.v);
  d.g = t0.g;
  d.h = t0.h;
  g.en = null;
  const s = new Set(g.l.map(a => a.i));
  const solo = g.l.filter(esCamino).length === 1 && esCamino(d);
  if (solo && (ed.facil || ed.iman) && !libre) {
    const e = enganchar(
      d,
      ed.hoyo.piezas.filter(a => !s.has(a.i)),
      ed.facil ? 2.4 : 1.5
    );
    if (e) {
      d.x = e.x;
      d.v = e.v;
      d.g = e.g;
      d.h = e.h;
      g.en = e.en;
    } else {
      d.x = aLaGrilla(ed, d.x, libre);
      d.v = aLaGrilla(ed, d.v, libre);
    }
  } else {
    d.x = aLaGrilla(ed, d.x, libre);
    d.v = aLaGrilla(ed, d.v, libre);
    if (!esCamino(d) && !esVista(d) && (ed.facil || ed.iman) && !libre) {
      llevarAlCentro(ed, d);
    }
  }

  if (d.t === 'adorno') {
    const piso = alturaDelPiso(ed, d.x, d.v);
    d.h = Number.isNaN(piso) ? (torreDebajo(ed, d.x, d.v, s) ?? t0).h : piso;
  }

  g.mira = true;
  ponerPiezas(ed, g);
  const T = performance.now();
  if (g.en && T - ed.proximoArmado > 160 && !ed.pegado) {
    sonar('pique', 0.5);
  }

  ed.pegado = !!g.en;
  ed.proximoArmado = T;
}
/** ¿Dejarlo así taparía un hoyo? Se ve en rojo antes de soltar */
export function mirarSiTapa(ed: Editor, g: Extract<Gesto, { t: 'mover' | 'asa' }>) {
  const t = performance.now();
  const h = ed.hoyo;
  g.mira = false;
  if (g.t === 'asa') {
    g.tapa = tapones(h, foto(JSON.parse(g.ini))).length > 0;
    if (!g.tapa) {
      g.ok = JSON.stringify(h.piezas);
    }
  } else {
    const s = new Set(g.l.map(p => p.i));
    const { ini, d } = g;
    const l = g.l.map(hechas);
    mover(l, ini.x, ini.v, d.g - ini.g, d.x - ini.x, d.v - ini.v);
    g.tapa =
      !g.basura &&
      tapones({ ...h, piezas: [...h.piezas.filter(p => !s.has(p.i)), ...l] }, foto(h.piezas)).some(p =>
        s.has(p.i)
      );
  }

  ed.proximaRevision = performance.now() + (performance.now() - t) * 3;
}
/** Los objetos se acomodan solos en el medio del camino */
export function llevarAlCentro(ed: Editor, d: Pieza) {
  for (const p of ed.hoyo.piezas) {
    if ((p.t === 'recto' || p.t === 'escalera') && ed.pisoDeCadaPieza.has(p.i)) {
      const a = con(p);
      const [l, s] = aPieza(p, d.x, d.v);
      if (Math.abs(l) < 0.4 && Math.abs(s) < a.la / 2) {
        [d.x, d.v] = aHoyo(p, 0, s);
        return;
      }
    } else if (p.t === 'disco' && Math.hypot(d.x - p.x, d.v - p.v) < 0.6) {
      d.x = p.x;
      d.v = p.v;
      return;
    }
  }
}
export function ponerPiezas(ed: Editor, g: Extract<Gesto, { t: 'mover' }>) {
  if (!ed.fantasma) {
    return;
  }

  const { ini, d } = g;
  const a = (d.g - ini.g) * G;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const x = d.x - (ini.x * c - ini.v * s);
  const v = d.v - (ini.x * s + ini.v * c);
  let y = d.h - ini.h;
  if (vaEnPiso(d) || d.t === 'ventilador') {
    const e = alturaDelPiso(ed, d.x, d.v);
    y = !Number.isNaN(e) ? e : pisoMasCerca(ed, d.x, d.v);
  }

  ed.fantasma.g.position.set(x, y, -v);
  ed.fantasma.g.rotation.y = a;
}
export function soltarPiezas(ed: Editor, g: Extract<Gesto, { t: 'mover' }>, corte: boolean) {
  soltarFantasma(ed);
  ed.raiz.classList.remove('moviendo', 'tira');
  ed.pegado = false;
  if (corte || (g.nueva && g.basura)) {
    armarHoyo(ed);
    return;
  }

  if (g.basura) {
    quitarPiezas(
      ed,
      g.l.filter(p => ed.seleccion.has(p.i))
    );
    if (ed.vivo) {
      armarHoyo(ed);
    }

    return;
  }

  const cabe = ed.hacer(
    () => {
      const { d, ini, l } = g;
      const P = ed.hoyo.piezas;
      if (g.nueva) {
        P.push(...l);
        ed.seleccion = new Set(l.map(p => p.i));
      }

      mover(l, ini.x, ini.v, d.g - ini.g, d.x - ini.x, d.v - ini.v, r2(d.h - ini.h));
      acomodarAlSoltar(ed, l, g.nueva);
    },
    '',
    new Set(g.l.map(p => p.i))
  );
  armarHoyo(ed);
  if (!cabe) {
    sonar('suelta');
    return;
  }

  sonar('bloque', 0.8);
  levantarPolvo(ed, g.d);
  if (g.nueva) {
    yaVioLaMano(ed);
  }
}
/** Lo que se acomoda solo al soltar: una salida por hoyo, nada en el aire en modo fácil, cada adorno con su torre */
export function acomodarAlSoltar(ed: Editor, l: Pieza[], nueva: Ficha | null) {
  const P = ed.hoyo.piezas;
  for (const p of l) {
    if (p.t === 'salida') {
      ed.hoyo.piezas = ed.hoyo.piezas.filter(q => q.t !== 'salida' || q.i === p.i);
    }

    if (nueva && p.t === 'portal') {
      parejaDe(ed, p);
    }

    if (p.t === 'adorno') {
      darleTorre(ed, p);
    }

    if (ed.facil && vaEnPiso(p) && !esVista(p)) {
      const m = compilar(aDatos({ ...ed.hoyo, piezas: P.filter(esCamino) }, true), true);
      if (m.piso.length && suelo(m, p.x, -p.v) !== suelo(m, p.x, -p.v)) {
        const q = pisoCerca(m, p.x, p.v, 0.7);
        if (q && Math.hypot(q[0] - p.x, q[1] - p.v) < 5) {
          [p.x, p.v] = q;
        }
      }
    }
  }
}
/** Un adorno en el vacío trae su propia torre */
export function darleTorre(ed: Editor, p: Pieza) {
  const a = con(p);
  const P = ed.hoyo.piezas;
  const d = ADORNOS[a.q];
  if (!d || d.anima === 'flota' || d.anima === 'vapor') {
    if (d && !torreDebajo(ed, p.x, p.v)) {
      p.h = Math.max(p.h, 5);
    }

    return;
  }

  const m = compilar(aDatos({ ...ed.hoyo, piezas: P.filter(esCamino) }, true), true);
  const y = suelo(m, p.x, -p.v);
  const t = torreDebajo(ed, p.x, p.v);
  if (!Number.isNaN(y)) {
    p.h = r2(y);
    return;
  }

  if (t) {
    p.h = t.h;
    return;
  }

  const L = r2(d.radio * a.s * 2 + 1.2);
  const gru = p.gru ?? numeroDeGrupo(ed);
  p.gru = gru;
  P.push({
    i: libreId(ed.hoyo),
    t: 'torre',
    x: p.x,
    v: p.v,
    h: p.h,
    g: p.g,
    an: L,
    la: L,
    c: (p.i * 7) % 3,
    gru
  });
  if (ed.seleccion.has(p.i)) {
    ed.seleccion.add(P[P.length - 1].i);
  }
}
export function parejaDe(ed: Editor, p: Pieza) {
  const m = ed.mundo;
  const q = buscarLugarLibre(ed, -p.x, -p.v, (x, v) => Math.hypot(x - p.x, v - p.v) > 5) ??
    pisoCerca(m, p.x + 2, p.v, 0.7) ?? [p.x + 3, p.v];
  ed.hoyo.piezas.push({ i: libreId(ed.hoyo), t: 'portal', x: q[0], v: q[1], h: 0, g: 0, par: p.par });
}
export function levantarPolvo(ed: Editor, p: Pieza) {
  const y = altoDePieza(ed, p);
  ed.casa.escena.chispas.emitir(16, {
    p: { x: p.x, y: y + 0.1, z: -p.v },
    colores: ['#ffffff', ed.tema.piso, ed.tema.mecanismos[1]],
    velocidad: 3,
    sube: 2,
    vida: 0.5,
    tamano: 0.16,
    luz: 1.2
  });
}
