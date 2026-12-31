/* Guardar un mapa en un archivo y leerlo, revisando que esté sano */

import type { Hora } from '../canchas/tipos';
import { TEMAS } from '../configuracion/colores/canchas';
import { IDS, type IdPoder } from '../configuracion/poderes';
import { ASPECTOS } from '../escena/adornos/aspectos';
import { ambienteNuevo, hoyoNuevo, nuevoId } from './nuevo';
import { COLORES_MAPA, DEF } from './piezas';
import { VERSION, type Ambiente, type HoyoMapa, type Mapa, type Pieza } from './tipos';

/* ---------- archivo .golfazo ---------- */
/** Texto del archivo: legible, para poder abrirlo, compararlo o mandárselo a alguien */
export function escribir(mapa: Mapa): string {
  const { foto, ...q } = mapa;
  return JSON.stringify(
    {
      golfazo: VERSION,
      que: 'Mapa de Golfazo. Se abre desde el Creador de mapas.',
      mapa: {
        ...q,
        hoyos: q.hoyos.map(hoyo => ({ ...hoyo, piezas: hoyo.piezas.map(pieza => JSON.stringify(pieza)) })),
        ...(foto ? { foto } : {})
      }
    },
    null,
    1
  ).replace(/"(\{\\"i\\".*?\})"(,?)$/gm, (_, s: string, c: string) => JSON.parse(`"${s}"`) + c);
}
/** Lo que viene de afuera: puede traer cualquier cosa */
type Crudo = Record<string, unknown>;
const esPoder = (k: unknown): k is IdPoder => (IDS as unknown[]).includes(k);
const esNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const num = (v: unknown, d: number, a = -400, b = 400) => (esNum(v) ? Math.max(a, Math.min(b, v)) : d);
const txt = (v: unknown, n: number) =>
  typeof v === 'string'
    ? v
        .replace(/\p{Cc}/gu, ' ')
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
  // -1 es un obstáculo que no se ve, porque lo dibuja un adorno
  as: [-1, ASPECTOS.length - 1],
  c: [0, 99],
  s: [0.05, 30],
  par: [0, 1e9],
  gru: [0, 1e9],
  dx: [-LEJOS, LEJOS],
  dv: [-LEJOS, LEJOS]
};
/** Una pieza que viene de afuera: se queda solo con lo que se entiende */
function leerPieza(q: Crudo, i: number): Pieza | null {
  if (!q || typeof q !== 'object' || !(String(q.t) in DEF)) {
    return null;
  }

  const p: Crudo = {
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

  for (const k of ['rec', 'hie', 'fan', 'fal', 'fija']) {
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
    p.po = q.po.filter(esPoder);
  }

  return p as unknown as Pieza;
}
/** Lee un archivo .golfazo o un mapa guardado. Tira un Error con un texto para mostrar */
export function leer(texto: string | object): Mapa {
  const m = abrir(texto);
  const hoyos = (Array.isArray(m.hoyos) ? m.hoyos : []).slice(0, 200).map(leerHoyo);
  const foto = leerFoto(m.foto);
  return {
    id: typeof m.id === 'string' && /^[a-z0-9-]{4,40}$/.test(m.id) ? m.id : nuevoId(),
    rev: num(m.rev, Date.now(), 0, 9e15),
    nombre: txt(m.nombre, 28) || 'Mapa sin nombre',
    autor: txt(m.autor, 24),
    lema: txt(m.lema, 60),
    amb: leerAmbiente((m.amb ?? {}) as Crudo),
    hoyos: hoyos.length ? hoyos : [hoyoNuevo('Hoyo 1')],
    creado: num(m.creado, Date.now(), 0, 9e15),
    ...(foto ? { foto } : {})
  };
}
/** Lo de adentro del archivo, si es un mapa y de una versión que se entiende */
function abrir(texto: string | object): Crudo {
  let archivo: Crudo;
  try {
    archivo = (typeof texto === 'string' ? JSON.parse(texto) : texto) as Crudo;
  } catch {
    throw new Error('Ese archivo no es un mapa de Golfazo o está dañado.');
  }

  const { golfazo: version, mapa } = archivo && typeof archivo === 'object' ? archivo : {};
  if (!esNum(version) || !mapa || typeof mapa !== 'object') {
    throw new Error('Ese archivo no es un mapa de Golfazo.');
  }

  if (version > VERSION) {
    throw new Error(
      'Este mapa se hizo con una versión más nueva del juego. Recargá la página y probá de nuevo.'
    );
  }

  return mapa as Crudo;
}

const HORAS: Hora[] = ['dia', 'tarde', 'noche', 'nublado'];
function leerAmbiente(a: Crudo): Ambiente {
  const base = ambienteNuevo(typeof a.tema === 'string' && a.tema in TEMAS ? a.tema : 'plaza');
  return {
    ...base,
    col: leerColores(a.col, Object.keys(COLORES_MAPA)),
    hora: HORAS.find(h => h === a.hora) ?? 'dia',
    luz: num(a.luz, 1, 0.2, 2.5),
    torres: num(a.torres, 1, 0, 3),
    gente: num(a.gente, 1, 0, 3),
    bicho: a.bicho !== false,
    musica: num(a.musica, base.musica, -1, 20) | 0,
    sucesos: Array.isArray(a.sucesos)
      ? a.sucesos.filter((k): k is string => typeof k === 'string').slice(0, 40)
      : [],
    cada: num(a.cada, 40, 5, 600),
    ...(typeof a.tinta === 'boolean' ? { tinta: a.tinta } : {}),
    ...(typeof a.estrellas === 'boolean' ? { estrellas: a.estrellas } : {})
  };
}
/** De todos los colores que se esperan, los que están bien escritos */
const leerColores = (colores: unknown, claves: string[]): Record<string, string> =>
  Object.fromEntries(
    claves.flatMap(k => {
      const color = hex(((colores ?? {}) as Crudo)[k]);
      return color ? [[k, color]] : [];
    })
  );
const leerFoto = (foto: unknown) =>
  typeof foto === 'string' &&
  /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(foto) &&
  foto.length < 6e5
    ? foto
    : undefined;

function leerHoyo(crudo: unknown): HoyoMapa {
  const q = (crudo ?? {}) as Crudo;
  const hoyo: HoyoMapa = {
    nombre: txt(q.nombre, 32),
    par: num(q.par, 0, 0, 99) | 0,
    piezas: leerPiezas(q.piezas)
  };
  const col = leerColores(q.col, ['piso', 'pared', 'obst']);
  if (Object.keys(col).length) {
    hoyo.col = col;
  }

  if (q.hielo === true) {
    hoyo.hielo = true;
  }

  if (q.moco === true) {
    hoyo.moco = true;
  }

  if (esNum(q.suelo)) {
    hoyo.suelo = num(q.suelo, 0, 0, 5) | 0;
  }

  const poderes = Array.isArray(q.poderes) ? q.poderes.filter(esPoder) : [];
  if (poderes.length) {
    hoyo.poderes = poderes;
  }

  if (esNum(q.reloj) && q.reloj) {
    hoyo.reloj = q.reloj < 0 ? -1 : num(q.reloj, 0, 5, 36000);
  }

  return hoyo;
}
/** Cada pieza conserva su número. Si le falta o está repetido, recibe el primero libre */
function leerPiezas(crudas: unknown): Pieza[] {
  const usados = new Set<number>();
  let libre = 1;
  const piezas: Pieza[] = [];
  for (const cruda of (Array.isArray(crudas) ? crudas : []).slice(0, 5000) as Crudo[]) {
    const propio = esNum(cruda?.i) && cruda.i > 0 ? cruda.i | 0 : 0;
    let numero = propio;
    if (!propio || usados.has(propio)) {
      while (usados.has(libre)) {
        libre++;
      }

      numero = libre;
    }

    const pieza = leerPieza(cruda, numero);
    if (pieza) {
      usados.add(numero);
      piezas.push(pieza);
    }
  }

  return piezas;
}
