/* Guardar un mapa en un archivo y leerlo, revisando que esté sano */

import type { Hora } from '../canchas/tipos';
import { TEMAS } from '../configuracion/colores/canchas';
import { IDS, type IdPoder } from '../configuracion/poderes';
import { ambienteNuevo, hoyoNuevo, nuevoId } from './nuevo';
import { COLORES_MAPA, DEF } from './piezas';
import { VERSION, type Ambiente, type HoyoMapa, type Mapa, type Pieza } from './tipos';

/* ---------- archivo .golfazo ---------- */
/** Texto del archivo: legible, para poder abrirlo, compararlo o mandárselo a alguien */
export function escribir(m: Mapa): string {
  const { foto, ...q } = m;
  return JSON.stringify(
    {
      golfazo: VERSION,
      que: 'Mapa de Golfazo. Se abre desde el Creador de mapas.',
      mapa: {
        ...q,
        hoyos: q.hoyos.map(h => ({ ...h, piezas: h.piezas.map(p => JSON.stringify(p)) })),
        ...(foto ? { foto } : {})
      }
    },
    null,
    1
  ).replace(/"(\{\\"i\\".*?\})"(,?)$/gm, (_, s: string, c: string) => JSON.parse(`"${s}"`) + c);
}
const esNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const num = (v: unknown, d: number, a = -400, b = 400) => (esNum(v) ? Math.max(a, Math.min(b, v)) : d);
const txt = (v: unknown, n: number) =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u001f]/g, ' ')
        .trim()
        .slice(0, n)
    : '';
const hex = (v: unknown) =>
  typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : undefined;
/** Hasta dónde llega un hoyo, desde su centro */
export const LEJOS = 2000;
const LIM: Record<string, [number, number]> = {
  an: [0.2, 200],
  la: [0.2, 200],
  al: [0.05, 40],
  su: [-60, 60],
  r: [0.3, 200],
  ri: [0, 200],
  gr: [-720, 720],
  co: [0, 100],
  n: [1, 200],
  mas: [0, 9],
  lado: [-1, 1],
  per: [-600, 600],
  fase: [-10, 10],
  fz: [-200, 200],
  rx: [-200, 200],
  rv: [-200, 200],
  as: [0, 13],
  c: [0, 99],
  s: [0.05, 30],
  par: [0, 1e9],
  gru: [0, 1e9],
  dx: [-LEJOS, LEJOS],
  dv: [-LEJOS, LEJOS]
};
/** Una pieza que viene de afuera: se queda solo con lo que se entiende */
function leerPieza(q: Record<string, unknown>, i: number): Pieza | null {
  if (!q || typeof q !== 'object' || !(String(q.t) in DEF)) {
    return null;
  }

  const p: Record<string, unknown> = {
    i,
    t: q.t,
    x: num(q.x, 0, -LEJOS, LEJOS),
    v: num(q.v, 0, -LEJOS, LEJOS),
    h: num(q.h, 0, -200, 200),
    g: num(q.g, 0, -1e5, 1e5)
  };
  for (const [k, [a, b]] of Object.entries(LIM)) {
    if (esNum(q[k])) {
      p[k] = num(q[k], 0, a, b);
    }
  }

  for (const k of ['rec', 'hie', 'fija']) {
    if (q[k] === true) {
      p[k] = true;
    }
  }

  for (const k of ['col', 'cw']) {
    if (hex(q[k])) {
      p[k] = hex(q[k]);
    }
  }

  if (Array.isArray(q.pts)) {
    const l = q.pts.slice(0, 3000).map(n => num(n, 0, -LEJOS, LEJOS));
    p.pts = l.slice(0, l.length - (l.length % 3));
  }

  if (Array.isArray(q.ab)) {
    p.ab = q.ab.filter(k => typeof k === 'string' && k.length < 8).slice(0, 999);
  }

  if (typeof q.q === 'string') {
    p.q = q.q.slice(0, 24);
  }

  if (Array.isArray(q.po)) {
    p.po = q.po.filter(k => (IDS as string[]).includes(k as string));
  }

  return p as unknown as Pieza;
}
/** Lee un archivo .golfazo o un mapa guardado. Tira un Error con un texto para mostrar */
export function leer(texto: string | object): Mapa {
  let o: Record<string, unknown>;
  try {
    o = (typeof texto === 'string' ? JSON.parse(texto) : texto) as Record<string, unknown>;
  } catch {
    throw new Error('Ese archivo no es un mapa de Golfazo o está dañado.');
  }

  if (!o || typeof o !== 'object' || !esNum(o.golfazo) || !o.mapa || typeof o.mapa !== 'object') {
    throw new Error('Ese archivo no es un mapa de Golfazo.');
  }

  if (o.golfazo > VERSION) {
    throw new Error(
      'Este mapa se hizo con una versión más nueva del juego. Recargá la página y probá de nuevo.'
    );
  }

  const m = o.mapa as Record<string, unknown>;
  const a = (m.amb ?? {}) as Record<string, unknown>;
  const c = (a.col ?? {}) as Record<string, unknown>;
  const B = ambienteNuevo(typeof a.tema === 'string' && a.tema in TEMAS ? a.tema : 'plaza');
  const amb: Ambiente = {
    ...B,
    col: Object.fromEntries(Object.keys(COLORES_MAPA).flatMap(k => (hex(c[k]) ? [[k, hex(c[k])]] : []))),
    hora: ['dia', 'tarde', 'noche', 'nublado'].includes(a.hora as string) ? (a.hora as Hora) : 'dia',
    luz: num(a.luz, 1, 0.2, 2.5),
    torres: num(a.torres, 1, 0, 3),
    gente: num(a.gente, 1, 0, 3),
    bicho: a.bicho !== false,
    musica: num(a.musica, B.musica, -1, 20) | 0,
    sucesos: Array.isArray(a.sucesos)
      ? a.sucesos.filter((k): k is string => typeof k === 'string').slice(0, 40)
      : [],
    cada: num(a.cada, 40, 5, 600)
  };
  if (typeof a.tinta === 'boolean') {
    amb.tinta = a.tinta;
  }

  if (typeof a.estrellas === 'boolean') {
    amb.estrellas = a.estrellas;
  }

  const hoyos = (Array.isArray(m.hoyos) ? m.hoyos : [])
    .slice(0, 200)
    .map((q: Record<string, unknown>): HoyoMapa => {
      const vis = new Set<number>();
      let sig = 1;
      const l = (Array.isArray(q?.piezas) ? q.piezas : []).slice(0, 5000);
      const piezas: Pieza[] = [];
      for (const z of l) {
        const w = z as Record<string, unknown>;
        let i = esNum(w?.i) && w.i > 0 && !vis.has(w.i | 0) ? w.i | 0 : 0;
        if (!i) {
          while (vis.has(sig)) {
            sig++;
          }

          i = sig;
        }

        const p = leerPieza(w, i);
        if (p) {
          vis.add(i);
          piezas.push(p);
        }
      }

      const h: HoyoMapa = { nombre: txt(q?.nombre, 32), par: num(q?.par, 0, 0, 99) | 0, piezas };
      const k = (q?.col ?? {}) as Record<string, unknown>;
      const col = Object.fromEntries(
        ['piso', 'pared', 'obst'].flatMap(z => (hex(k[z]) ? [[z, hex(k[z])]] : []))
      );
      if (Object.keys(col).length) {
        h.col = col;
      }

      if (q?.hielo === true) {
        h.hielo = true;
      }

      if (q?.moco === true) {
        h.moco = true;
      }

      if (esNum(q?.suelo)) {
        h.suelo = num(q.suelo, 0, 0, 5) | 0;
      }

      if (Array.isArray(q?.poderes)) {
        const w = q.poderes.filter((z): z is IdPoder => (IDS as string[]).includes(z as string));
        if (w.length) {
          h.poderes = w;
        }
      }

      if (esNum(q?.reloj) && q.reloj) {
        h.reloj = q.reloj < 0 ? -1 : num(q.reloj, 0, 5, 36000);
      }

      return h;
    });
  const foto =
    typeof m.foto === 'string' &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(m.foto) &&
    m.foto.length < 6e5
      ? m.foto
      : undefined;
  return {
    id: typeof m.id === 'string' && /^[a-z0-9-]{4,40}$/.test(m.id) ? m.id : nuevoId(),
    rev: num(m.rev, Date.now(), 0, 9e15),
    nombre: txt(m.nombre, 28) || 'Mapa sin nombre',
    autor: txt(m.autor, 24),
    lema: txt(m.lema, 60),
    amb,
    hoyos: hoyos.length ? hoyos : [hoyoNuevo('Hoyo 1')],
    creado: num(m.creado, Date.now(), 0, 9e15),
    ...(foto ? { foto } : {})
  };
}
