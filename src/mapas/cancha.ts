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
function hoyoListo(mapa: Mapa, k: number): DatosHoyo {
  const c = `${mapa.id}@${mapa.rev}#${k}`;
  let datos = listos.get(c);
  if (!datos) {
    datos = aDatos(mapa.hoyos[k]);
    conectar(datos, mapa.hoyos[k]);
    if (listos.size > 240) {
      listos.clear();
    }

    listos.set(c, datos);
  }

  return datos;
}
/* ---------- los colores ---------- */
/** Cuánto hay de rojo, verde y azul en un '#rrggbb', de 0 a 255 */
const canales = (color: string) => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
const mezclarColores = (a: string, b: string, k: number) => {
  const deB = canales(b);
  const mezclados = canales(a).map((canal, i) => Math.round(canal * (1 - k) + deB[i] * k));
  return '#' + mezclados.map(n => n.toString(16).padStart(2, '0')).join('');
};
/** Qué tan claro se ve un color: 0 es negro y 1, blanco */
const claridad = (color: string) => {
  const [r, g, b] = canales(color).map(canal => Math.pow(canal / 255, 2.2));
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
};
/** El tema de un mapa: el de una cancha del juego con los colores que se hayan cambiado */
export function temaDeMapa(a: Ambiente): Tema {
  const base = TEMAS[a.tema] ?? TEMAS.plaza;
  const propio = a.col;
  const conTinta = a.tinta ?? !!base.tinta;
  const { fuerzaSol, ambiente, reflejo } = luzPara(base, conTinta);
  const tema: Tema = {
    ...base,
    piso: propio.piso ?? base.piso,
    pared: propio.pared ?? base.pared,
    obst: propio.obst ?? base.obst,
    bandera: propio.bandera ?? base.bandera,
    mecanismos: [propio.mec1 ?? base.mecanismos[0], propio.mec2 ?? base.mecanismos[1]],
    cielo: [propio.cielo1 ?? base.cielo[0], propio.cielo2 ?? base.cielo[1]],
    mono: [propio.mono1 ?? base.mono[0], propio.mono2 ?? base.mono[1], propio.mono3 ?? base.mono[2]],
    bicho: [propio.bicho1 ?? base.bicho[0], propio.bicho2 ?? base.bicho[1], propio.bicho3 ?? base.bicho[2]],
    sol: propio.sol ?? base.sol,
    fuerzaSol: fuerzaSol * a.luz,
    ambiente: ambiente * Math.sqrt(a.luz),
    reflejo,
    tinta: conTinta ? (base.tinta ?? '#1a1226') : undefined,
    pueblo: conTinta && base.pueblo,
    estrellas: a.estrellas ?? base.estrellas
  };
  if (propio.piso) {
    tema.oscuro = claridad(propio.piso) < 0.03;
  }

  if (propio.pared || propio.piso) {
    tema.interfaz = coloresDeBotones(tema);
  }

  return tema;
}
/** El dibujito con contorno se ilumina distinto. Si el mapa le cambia eso a la cancha, usa la luz de una que sea así */
function luzPara(base: Tema, conTinta: boolean): Tema {
  if (conTinta === !!base.tinta) {
    return base;
  }

  return conTinta ? TEMAS.rosquilla : TEMAS.plaza;
}
/** La barra sale de la pared, ni muy clara (el texto es blanco) ni casi negra; el acento, del piso */
function coloresDeBotones({ pared, piso }: Tema): Tema['interfaz'] {
  let barra = pared;
  while (claridad(barra) > 0.16) {
    barra = mezclarColores(barra, '#000000', 0.12);
  }

  if (claridad(barra) < 0.012) {
    barra = mezclarColores(barra, '#5a4a90', 0.35);
  }

  const acento = mezclarColores(piso, '#ffffff', claridad(piso) < 0.15 ? 0.45 : 0.12);
  return { barra, barra2: mezclarColores(barra, '#000000', 0.3), acento, borde: acento };
}

/* ---------- de mapa a cancha ---------- */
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
    const ambiente = m.amb;
    const clima: Ambientacion = {
      hora: ambiente.hora,
      torres: ambiente.torres,
      gente: ambiente.gente,
      bicho: ambiente.bicho,
      musica: ambiente.musica,
      sucesos: ambiente.sucesos,
      cada: ambiente.cada,
      aire: true
    };
    r = {
      id: k,
      nombre: m.nombre || 'Mapa sin nombre',
      lema: m.lema || (m.autor ? `De ${m.autor}` : 'Hecho con el creador'),
      hoyos: m.hoyos.map((_, i) => hoyoListo(m, i)),
      tema: temaDeMapa(ambiente),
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
/** Un texto que distingue a cada cancha: el número si es del juego, el id y la versión si es de un mapa */
export const claveDe = (c: { i: number; m?: Mapa }) => (c.m ? `${c.m.id}@${c.m.rev}` : String(c.i));
/** Los colores de una cancha: los propios de un mapa, o los que le tocan en configuracion/colores */
export const temaDe = (cancha: DatosCancha): Tema => cancha.tema ?? TEMAS[cancha.id];
/** Número propio de cada cancha, para el sorteo del decorado y la música */
export const semillaDe = (c: { i: number; m?: Mapa }) =>
  c.m ? [...c.m.id].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 9973, 7) + 1 : c.i + 1;
