/* Un mapa del creador convertido en cancha: colores, ambiente y hoyos */

import { CANCHAS } from '../canchas/indice';
import type { Ambientacion, DatosCancha, DatosHoyo } from '../canchas/tipos';
import { TEMAS } from '../configuracion/colores/canchas';
import type { Tema } from '../configuracion/colores/tema';
import { aDatos } from './aDatos';
import { conectar } from './conectar';
import type { Ambiente, Mapa } from './tipos';

/** Hoyo k de un mapa, listo para jugar */
const listos = new Map<string, DatosHoyo>();
function hoyoListo(m: Mapa, k: number): DatosHoyo {
  const c = `${m.id}@${m.rev}#${k}`;
  let d = listos.get(c);
  if (!d) {
    d = aDatos(m.hoyos[k]);
    conectar(d, m.hoyos[k]);
    if (listos.size > 240) {
      listos.clear();
    }

    listos.set(c, d);
  }

  return d;
}
/* ---------- de mapa a cancha ---------- */
const mez = (a: string, b: string, k: number) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
const luz = (c: string) =>
  [1, 3, 5].reduce(
    (s, i, j) => s + Math.pow(parseInt(c.slice(i, i + 2), 16) / 255, 2.2) * [0.2126, 0.7152, 0.0722][j],
    0
  );
/** El tema de un mapa: el de una cancha del juego con los colores que se hayan cambiado */
export function temaDeMapa(a: Ambiente): Tema {
  const t = TEMAS[a.tema] ?? TEMAS.plaza;
  const c = a.col;
  const tinta = a.tinta ?? !!t.tinta;
  const L = tinta === !!t.tinta ? t : tinta ? TEMAS.rosquilla : TEMAS.plaza;
  const r: Tema = {
    ...t,
    piso: c.piso ?? t.piso,
    pared: c.pared ?? t.pared,
    obst: c.obst ?? t.obst,
    bandera: c.bandera ?? t.bandera,
    mec: [c.mec1 ?? t.mec[0], c.mec2 ?? t.mec[1]],
    cielo: [c.cielo1 ?? t.cielo[0], c.cielo2 ?? t.cielo[1]],
    mono: [c.mono1 ?? t.mono[0], c.mono2 ?? t.mono[1], c.mono3 ?? t.mono[2]],
    bicho: [c.bicho1 ?? t.bicho[0], c.bicho2 ?? t.bicho[1], c.bicho3 ?? t.bicho[2]],
    sol: c.sol ?? t.sol,
    fuerzaSol: L.fuerzaSol * a.luz,
    ambiente: L.ambiente * Math.sqrt(a.luz),
    reflejo: L.reflejo,
    tinta: tinta ? (t.tinta ?? '#1a1226') : undefined,
    estrellas: a.estrellas ?? t.estrellas
  };
  if (c.piso) {
    r.oscuro = luz(c.piso) < 0.03;
  }

  if (c.pared || c.piso) {
    let b = r.pared;
    while (luz(b) > 0.16) {
      b = mez(b, '#000000', 0.12);
    }

    if (luz(b) < 0.012) {
      b = mez(b, '#5a4a90', 0.35);
    }

    r.ui = {
      barra: b,
      barra2: mez(b, '#000000', 0.3),
      acento: mez(r.piso, '#ffffff', luz(r.piso) < 0.15 ? 0.45 : 0.12),
      borde: mez(r.piso, '#ffffff', luz(r.piso) < 0.15 ? 0.45 : 0.12)
    };
  }

  return r;
}
const hechas = new Map<string, DatosCancha>();
/** La cancha que se eligió: una del juego o un mapa del creador */
export function canchaDe(c: { i: number; m?: Mapa }): DatosCancha {
  const m = c.m;
  if (!m) {
    return CANCHAS[c.i];
  }

  const k = `${m.id}@${m.rev}`;
  let r = hechas.get(k);
  if (!r) {
    const a = m.amb;
    const clima: Ambientacion = {
      hora: a.hora,
      torres: a.torres,
      gente: a.gente,
      bicho: a.bicho,
      musica: a.musica,
      sucesos: a.sucesos,
      cada: a.cada,
      aire: true
    };
    r = {
      id: k,
      nombre: m.nombre || 'Mapa sin nombre',
      lema: m.lema || (m.autor ? `De ${m.autor}` : 'Hecho con el creador'),
      hoyos: m.hoyos.map((_, i) => hoyoListo(m, i)),
      tema: temaDeMapa(a),
      clima,
      foto: m.foto ?? ''
    };
    if (hechas.size > 8) {
      hechas.clear();
    }

    hechas.set(k, r);
  }

  r.foto = m.foto ?? '';
  return r;
}
/** Un solo hoyo, sin preparar los demás (para el Worker de los bots) */
export const hoyoDe = (c: { i: number; m?: Mapa }, k: number): DatosHoyo =>
  c.m ? hoyoListo(c.m, k) : CANCHAS[c.i].hoyos[k];
export const claveDe = (c: { i: number; m?: Mapa }) => (c.m ? `${c.m.id}@${c.m.rev}` : String(c.i));
export const temaDe = (c: DatosCancha): Tema => c.tema ?? TEMAS[c.id];
/** Número propio de cada cancha, para el sorteo del decorado y la música */
export const semillaDe = (c: { i: number; m?: Mapa }) =>
  c.m ? [...c.m.id].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 9973, 7) + 1 : c.i + 1;
